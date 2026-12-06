import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks";

type Kind = "clean" | "listed" | "dga" | "syn";
type Packet = {
  id: number;
  kind: Kind;
  x: number;
  state: "in" | "pass" | "sink" | "drop";
  t: number; // time since verdict
  lit: boolean;
};

const KINDS: Record<Kind, { label: string; color: string; engines: number[]; sub: string }> = {
  clean: { label: "Normal browsing", color: "var(--fg)", engines: [], sub: "forwarded unchanged" },
  listed: { label: "Known-bad domain", color: "var(--blue)", engines: [0], sub: "signature hit → sinkholed to a warning page" },
  dga: { label: "DGA / NXDOMAIN flood", color: "var(--hl)", engines: [1, 2], sub: "entropy + DNS agree → dropped" },
  syn: { label: "SYN flood", color: "var(--accent)", engines: [3], sub: "rate limiter → held to ~5 new connections/s/source" },
};

const ENGINES = ["Signature", "Entropy", "DNS parser", "Rate limit"];

// geometry (viewBox 1000 x 380)
const X_SRC = 940;
const X_IN = 640;
const X_MID = 520;
const X_OUT = 400;
const X_END = 150;
const Y = 150;

export default function PacketPipeline() {
  const gRef = useRef<SVGGElement>(null);
  const packets = useRef<Packet[]>([]);
  const nextId = useRef(1);
  const flags = useRef<number[]>([0, 0, 0, 0]);
  const lights = useRef<(SVGElement | null)[]>([]);
  const warn = useRef<SVGGElement>(null);
  const warnT = useRef(0);
  const [counts, setCounts] = useState({ fwd: 0, sink: 0, drop: 0 });
  const cnt = useRef({ fwd: 0, sink: 0, drop: 0 });
  const [auto, setAuto] = useState(true);
  const autoRef = useRef(true);
  const [last, setLast] = useState<Kind | null>(null);
  const visible = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduced = prefersReducedMotion();

  autoRef.current = auto;

  const send = (kind: Kind, n = 1) => {
    setLast(kind);
    for (let i = 0; i < n; i++) {
      packets.current.push({
        id: nextId.current++,
        kind,
        x: X_SRC + i * 34,
        state: "in",
        t: 0,
        lit: false,
      });
    }
  };

  useEffect(() => {
    const svg = svgRef.current!;
    const sc = scrollRef.current;
    if (sc) sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.1 });
    io.observe(svg);
    let raf = 0;
    let prev = performance.now();
    let spawn = 0;
    let flush = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (visible.current) {
        if (autoRef.current && !reduced) {
          spawn -= dt;
          if (spawn <= 0) {
            const r = Math.random();
            send(r < 0.5 ? "clean" : r < 0.72 ? "listed" : r < 0.88 ? "dga" : "syn");
            spawn = 0.7 + Math.random() * 0.8;
          }
        }
        const speed = 190;
        const list = packets.current;
        for (const p of list) {
          if (p.state === "in") {
            p.x -= speed * dt;
            if (!p.lit && p.x < X_IN) {
              p.lit = true;
              for (const e of KINDS[p.kind].engines) flags.current[e] = 1;
            }
            if (p.x <= X_MID) {
              p.x = X_MID;
              if (p.kind === "clean") {
                p.state = "pass";
                cnt.current.fwd++;
              } else if (p.kind === "listed") {
                p.state = "sink";
                cnt.current.sink++;
              } else {
                p.state = "drop";
                cnt.current.drop++;
              }
              p.t = 0;
            }
          } else {
            p.t += dt;
            if (p.state === "pass" || p.state === "sink") {
              p.x -= speed * dt;
              if (p.x < X_END) {
                p.state = "drop";
                p.t = 99;
                if (p.kind === "listed") warnT.current = 1.8;
              }
            }
          }
        }
        for (let i = list.length - 1; i >= 0; i--) {
          if (list[i].state === "drop" && list[i].t > 0.55) list.splice(i, 1);
        }
        // engine lights decay
        for (let i = 0; i < 4; i++) {
          flags.current[i] = Math.max(0, flags.current[i] - dt * 1.6);
          const el = lights.current[i];
          if (el) el.style.opacity = String(0.14 + flags.current[i] * 0.36);
        }
        warnT.current = Math.max(0, warnT.current - dt);
        if (warn.current) warn.current.style.opacity = String(Math.min(1, warnT.current * 2));

        // draw packets
        const g = gRef.current!;
        let html = "";
        for (const p of list) {
          const c = KINDS[p.kind].color;
          if (p.state === "drop") {
            const k = p.t;
            if (k > 5) continue;
            const r = 8 + k * 60;
            html += `<g opacity="${Math.max(0, 1 - k / 0.55)}"><circle cx="${p.x}" cy="${Y}" r="${r}" fill="none" style="stroke:${c}" stroke-width="2"/><path d="M${p.x - 7} ${Y - 7}L${p.x + 7} ${Y + 7}M${p.x + 7} ${Y - 7}L${p.x - 7} ${Y + 7}" style="stroke:${c}" stroke-width="3" stroke-linecap="round"/></g>`;
          } else {
            const col = p.state === "sink" ? "var(--blue)" : c;
            html += `<rect x="${p.x - 11}" y="${Y - 8}" width="22" height="16" rx="3" style="fill:${col}"/>`;
            if (p.state === "sink")
              html += `<path d="M${p.x} ${Y - 6}l6 2v4c0 3-3 5-6 6c-3-1-6-3-6-6v-4z" style="fill:var(--bg)"/>`;
          }
        }
        g.innerHTML = html;

        flush += dt;
        if (flush > 0.2) {
          flush = 0;
          setCounts({ ...cnt.current });
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <div className="pipe">
      <p className="pipe-hint">Swipe the diagram sideways to see the computer and the router.</p>
      <div className="pipe-scroll" ref={scrollRef}>
      <svg ref={svgRef} viewBox="-20 56 1090 292" role="img" aria-label="Animated diagram: packets flow from the router through the HASS FPGA to the computer. Clean traffic is forwarded, known-bad domains are redirected to a warning page, and attacks are dropped.">
        <defs>
          <linearGradient id="trk" x1="0" x2="1">
            <stop offset="0" stopColor="#888" stopOpacity="0.1" />
            <stop offset="1" stopColor="#888" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* wire */}
        <line x1={X_END} y1={Y} x2={X_SRC + 20} y2={Y} stroke="var(--rule2)" strokeWidth="2" strokeDasharray="2 8" />

        {/* computer */}
        <g transform={`translate(${X_END - 70} ${Y - 62})`}>
          <rect x="0" y="0" width="96" height="66" rx="6" style={{ fill: "var(--wash)", stroke: "var(--fg)" }} strokeOpacity="0.55" strokeWidth="2" />
          <path d="M-12 76h120l-10 12H-2z" style={{ fill: "var(--fg)" }} fillOpacity="0.5" />
          <g ref={warn} opacity="0">
            <rect x="6" y="6" width="84" height="54" rx="3" style={{ fill: "var(--blue)" }} />
            <path d="M48 16l12 4v8c0 7-5 11-12 14c-7-3-12-7-12-14v-8z" fill="#fff" />
            <rect x="26" y="46" width="44" height="3" rx="1.5" fill="#fff" fillOpacity="0.8" />
          </g>
        </g>
        <text x={X_END - 22} y={Y + 108} className="pipe-t" textAnchor="middle">Protected computer</text>

        {/* HASS */}
        <g>
          <rect x={X_OUT - 24} y={Y - 74} width={X_IN - X_OUT + 48} height="148" rx="18" style={{ fill: "var(--blue)", stroke: "var(--blue)" }} fillOpacity="0.14" strokeWidth="2" />
          <text x={(X_OUT + X_IN) / 2} y={Y - 24} className="pipe-big" textAnchor="middle">HASS</text>
          <text x={(X_OUT + X_IN) / 2} y={Y + 30} className="pipe-t" textAnchor="middle">Artix-7 FPGA · inline bridge</text>
          <text x={(X_OUT + X_IN) / 2} y={Y + 54} className="pipe-s" textAnchor="middle">verdict: 2 flags, or 1 signature hit</text>
        </g>

        {/* engines */}
        {ENGINES.map((e, i) => (
          <g key={e} transform={`translate(${X_OUT - 24 + i * 100} ${Y + 100})`}>
            <rect ref={(el) => { lights.current[i] = el; }} width="92" height="46" rx="10" style={{ fill: "var(--blue)", stroke: "var(--blue)", opacity: 0.14 }} strokeWidth="1.5" />
            <text x="46" y="28" className="pipe-eng" textAnchor="middle">{e}</text>
          </g>
        ))}
        <path d={`M${X_MID} ${Y + 74} V${Y + 100}`} style={{ stroke: "var(--blue)" }} strokeOpacity="0.5" strokeWidth="2" />
        <text x={X_OUT - 24} y={Y + 172} className="pipe-s">4 engines inspect every frame in parallel</text>

        {/* router */}
        <g transform={`translate(${X_SRC - 30} ${Y - 40})`}>
          <rect x="0" y="34" width="90" height="34" rx="8" style={{ fill: "var(--fg)" }} fillOpacity="0.9" />
          <circle cx="16" cy="51" r="3.5" style={{ fill: "var(--bg)" }} />
          <circle cx="30" cy="51" r="3.5" style={{ fill: "var(--bg)" }} />
          <circle cx="44" cy="51" r="3.5" style={{ fill: "var(--blue)" }} />
          <path d="M20 34L12 6M70 34l8-28" style={{ stroke: "var(--fg)" }} strokeWidth="3" strokeLinecap="round" />
        </g>
        <text x={X_SRC + 15} y={Y + 108} className="pipe-t" textAnchor="middle">Router / internet</text>

        <g ref={gRef} />
      </svg>
      </div>

      <div className="pipe-ctl">
        <div className="pipe-btns">
          {(Object.keys(KINDS) as Kind[]).map((k) => (
            <button key={k} className="pbtn" style={{ ["--c" as any]: KINDS[k].color }} onClick={() => send(k, k === "syn" || k === "dga" ? 4 : 1)}>
              <i /> {KINDS[k].label}
            </button>
          ))}
          <button className={`pbtn ghost ${auto ? "on" : ""}`} onClick={() => setAuto((a) => !a)} aria-pressed={auto}>
            {auto ? "Auto traffic: on" : "Auto traffic: off"}
          </button>
        </div>
        <div className="pipe-read" aria-live="polite">
          {last ? <span><b>{KINDS[last].label}</b> — {KINDS[last].sub}</span> : <span>Send traffic through the device.</span>}
        </div>
        <div className="pipe-counts">
          <div><b>{counts.fwd}</b><span>forwarded</span></div>
          <div><b className="c-blue">{counts.sink}</b><span>sinkholed</span></div>
          <div><b className="c-red">{counts.drop}</b><span>dropped</span></div>
        </div>
      </div>
    </div>
  );
}
