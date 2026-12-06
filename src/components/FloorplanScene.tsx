import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks";

type Block = { w: number; h: number; x: number; y: number };
type Floorplan = {
  name: string;
  W: number;
  H: number;
  utilization: number;
  blocks: Block[];
  nets: number[][];
};

const PALETTE = ["#FF4D2E", "#FFB300", "#2F6BFF", "#16C79A", "#A855F7", "#FF5FA2", "#00B8D9", "#F2EDE1"];
const CHARCOAL = "#34343A";

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(clamp(c + (amt >= 0 ? (255 - c) * amt : c * amt), 0, 255));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

type Piece = {
  w: number;
  h: number;
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  rot0: number;
  depth: number;
  phase: number;
  delay: number;
  ci: number;
  label: string;
  cx: number;
  cy: number;
  t: number;
  base: string;
  hi: string;
};

export default function FloorplanScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const [fp, setFp] = useState<Floorplan | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/floorplan.json`)
      .then((r) => r.json())
      .then(setFp)
      .catch(() => setFp(null));
  }, []);

  useEffect(() => {
    if (!fp) return;
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const hud = hudRef.current!;
    const ctx = canvas.getContext("2d", { alpha: true })!;
    const reduced = prefersReducedMotion();
    const rnd = mulberry32(1337);
    const n = fp.blocks.length;

    // The bottom of the chip lands first, so the floorplan stacks upward.
    const order = fp.blocks
      .map((b, i) => ({ i, y: b.y + b.h / 2 }))
      .sort((a, b) => b.y - a.y)
      .map((o) => o.i);
    const rank = new Array<number>(n);
    order.forEach((idx, r) => (rank[idx] = r));

    const pieces: Piece[] = fp.blocks.map((b, i) => ({
      w: b.w,
      h: b.h,
      tx: b.x + b.w / 2,
      ty: b.y + b.h / 2,
      sx: lerp(-0.04, 1.04, rnd()),
      sy: lerp(-0.04, 1.04, rnd()),
      rot0: (rnd() - 0.5) * Math.PI * 1.7,
      depth: lerp(0.55, 1.55, rnd()),
      phase: rnd() * Math.PI * 2,
      delay: 0.1 + 0.46 * (rank[i] / (n - 1)) + (rnd() - 0.5) * 0.05,
      ci: Math.floor(rnd() * PALETTE.length),
      label: `${i}`,
      cx: 0,
      cy: 0,
      t: 0,
      base: "",
      hi: "",
    }));
    const drawOrder = pieces.slice().sort((a, b) => a.depth - b.depth);
    const DUR = 0.2;
    const sumArea = pieces.reduce((s, p) => s + p.w * p.h, 0);

    let dirty = true;
    let light = false;
    const applyTheme = () => {
      light = document.documentElement.dataset.theme === "light";
      for (const p of pieces) {
        const base = light && p.ci === 7 ? CHARCOAL : PALETTE[p.ci];
        p.base = shade(base, -0.04);
        p.hi = shade(base, 0.2);
      }
    };
    applyTheme();
    const mo = new MutationObserver(() => {
      applyTheme();
      dirty = true;
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let vw = 0,
      vh = 0,
      dpr = 1,
      unit = 1,
      ox = 0,
      oy = 0;
    const layout = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      vw = canvas.clientWidth;
      vh = canvas.clientHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      if (vw >= 900) {
        const rw = vw * 0.5;
        unit = Math.min(rw / fp.W, (vh * 0.74) / fp.H);
        ox = vw * 0.93 - fp.W * unit;
        oy = (vh - fp.H * unit) / 2 + vh * 0.02;
      } else {
        const capEl = wrap.querySelector<HTMLElement>(".cap");
        const capH = capEl ? capEl.offsetHeight : 220;
        const hudH = hud.offsetHeight || 90;
        const top = Math.max(138, vh * 0.1);
        const bottom = vh - hudH - capH - 70;
        unit = Math.max(0.3, Math.min((vw * 0.9) / fp.W, (bottom - top) / fp.H));
        ox = (vw - fp.W * unit) / 2;
        oy = top;
      }
      dirty = true;
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);

    let target = 0,
      cur = 0,
      last = -1;
    const readScroll = () => {
      const r = wrap.getBoundingClientRect();
      target = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };
    readScroll();
    cur = target;
    window.addEventListener("scroll", readScroll, { passive: true });

    const q = (s: string) => hud.querySelector<HTMLElement>(s)!;
    const elHp = q("[data-hpwl]");
    const elHpBar = q("[data-hpbar]");
    const elDead = q("[data-dead]");
    const elPlaced = q("[data-placed]");
    const elRatio = q("[data-ratio]");
    const caps = Array.from(wrap.querySelectorAll<HTMLElement>("[data-from]"));
    const hero = wrap.querySelector<HTMLElement>("[data-hero]")!;
    const cue = wrap.querySelector<HTMLElement>("[data-cue]")!;

    // Wirelength (HPWL) is still measured from the real netlist for the HUD, but the wires are not drawn.
    const computeHpwl = () => {
      let tot = 0;
      for (const net of fp.nets) {
        let x0 = 1e9,
          x1 = -1e9,
          y0 = 1e9,
          y1 = -1e9;
        for (const k of net) {
          const p = pieces[k];
          if (p.cx < x0) x0 = p.cx;
          if (p.cx > x1) x1 = p.cx;
          if (p.cy < y0) y0 = p.cy;
          if (p.cy > y1) y1 = p.cy;
        }
        tot += x1 - x0 + (y1 - y0);
      }
      return tot / unit;
    };

    const place = (p: Piece, t: number, time: number) => {
      const e = easeOut(t);
      const drift = (1 - e) * (reduced ? 0 : 1);
      const sx = p.sx * vw + Math.sin(time * 0.0004 + p.phase) * 14 * drift * p.depth;
      const sy = p.sy * vh + Math.cos(time * 0.00033 + p.phase * 1.3) * 12 * drift * p.depth;
      p.cx = lerp(sx, ox + p.tx * unit, e);
      p.cy = lerp(sy, oy + p.ty * unit, e);
    };

    pieces.forEach((p) => place(p, 1, 0));
    const hpEnd = computeHpwl();
    pieces.forEach((p) => place(p, 0, 0));
    const hp0 = computeHpwl();

    let raf = 0;
    let lastHud = 0;
    let frame = 0;
    let placed = 0;
    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      cur += (target - cur) * (reduced ? 1 : 0.14);
      if (Math.abs(target - cur) < 0.0004) cur = target;
      const p = cur;
      const moved = p !== last;
      const drifting = !reduced && p < 0.62;

      if (moved) {
        last = p;
        const heroA = 1 - smooth(0.04, 0.15, p);
        hero.style.opacity = String(heroA);
        hero.style.transform = `translate3d(0,${(1 - heroA) * -40}px,0)`;
        hero.style.visibility = heroA < 0.01 ? "hidden" : "visible";
        cue.style.opacity = String(1 - smooth(0, 0.05, p));
        hud.style.opacity = String(smooth(0.1, 0.18, p));
        for (const c of caps) {
          const a = parseFloat(c.dataset.from!);
          const b = parseFloat(c.dataset.to!);
          const o = Math.min(smooth(a, a + 0.04, p), 1 - smooth(b - 0.04, b, p));
          c.style.opacity = String(o);
          c.style.transform = `translate3d(0,${(1 - o) * 26}px,0)`;
          c.style.visibility = o < 0.01 ? "hidden" : "visible";
        }
      }
      // Nothing is moving: skip the frame entirely.
      if (!moved && !drifting && !dirty) return;
      // Pure drift (hero state) only needs ~30fps.
      if (!moved && !dirty && drifting && frame++ & 1) return;
      dirty = false;

      placed = 0;
      for (const pc of pieces) {
        pc.t = clamp((p - pc.delay) / DUR);
        if (pc.t >= 1) placed++;
        place(pc, pc.t, time);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      const fgRgb = light ? "14,14,16" : "242,237,225";

      // dashed die outline, fading in as the floorplan forms
      const ca = smooth(0.35, 0.8, p);
      if (ca > 0.01) {
        const pad = 14;
        ctx.save();
        ctx.globalAlpha = ca * 0.9;
        ctx.strokeStyle = `rgba(${fgRgb},0.5)`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 5]);
        ctx.strokeRect(ox - pad, oy - pad, fp.W * unit + pad * 2, fp.H * unit + pad * 2);
        ctx.setLineDash([]);
        ctx.fillStyle = `rgba(${fgRgb},0.7)`;
        ctx.font = '500 11px "HNLT Ex", sans-serif';
        ctx.fillText(`${fp.name.toUpperCase()}  ·  ${fp.W} × ${fp.H}`, ox - pad, oy - pad - 10);
        ctx.restore();
      }

      const showLabels = placed === n && unit > 0.9;
      ctx.lineWidth = 1;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '500 10px "HNLT Cn", sans-serif';
      for (const pc of drawOrder) {
        const e = easeOut(pc.t);
        const z = (1 - pc.t) * (1 - pc.t);
        const s = lerp(pc.depth, 1, e) * (1 + 0.28 * z);
        const w = pc.w * unit * s;
        const h = pc.h * unit * s;
        const rot = pc.rot0 * (1 - e) * (1 - e) + Math.sin(pc.t * Math.PI * 3) * 0.05 * (1 - pc.t);
        ctx.save();
        ctx.translate(pc.cx, pc.cy);
        ctx.rotate(rot);

        const sh = 3 + z * 26;
        ctx.fillStyle = light ? `rgba(60,40,10,${0.14 + 0.24 * z})` : `rgba(0,0,0,${0.2 + 0.3 * z})`;
        ctx.fillRect(-w / 2 + sh * 0.6, -h / 2 + sh, w, h);

        ctx.fillStyle = pc.base;
        ctx.fillRect(-w / 2, -h / 2, w, h);
        // cheap top highlight instead of a per-block gradient
        ctx.fillStyle = pc.hi;
        ctx.fillRect(-w / 2, -h / 2, w, Math.max(2, h * 0.14));
        ctx.strokeStyle = light ? "rgba(14,14,16,0.45)" : "rgba(10,10,11,0.55)";
        ctx.strokeRect(-w / 2, -h / 2, w, h);

        const flash = clamp(1 - Math.abs(pc.t - 0.94) / 0.06);
        if (flash > 0.01 && pc.t > 0) {
          ctx.fillStyle = `rgba(255,255,255,${flash * 0.55})`;
          ctx.fillRect(-w / 2, -h / 2, w, h);
        }
        if (showLabels && w > 34 && h > 20) {
          ctx.fillStyle = light && pc.ci === 7 ? "rgba(242,237,225,0.8)" : "rgba(10,10,11,0.6)";
          ctx.fillText(pc.label, 0, 0);
        }
        ctx.restore();
      }

      if (time - lastHud > 100) {
        lastHud = time;
        const hp = computeHpwl();
        let bx0 = 1e9,
          bx1 = -1e9,
          by0 = 1e9,
          by1 = -1e9;
        for (const pc of pieces) {
          bx0 = Math.min(bx0, pc.cx - (pc.w * unit) / 2);
          bx1 = Math.max(bx1, pc.cx + (pc.w * unit) / 2);
          by0 = Math.min(by0, pc.cy - (pc.h * unit) / 2);
          by1 = Math.max(by1, pc.cy + (pc.h * unit) / 2);
        }
        const bboxA = ((bx1 - bx0) * (by1 - by0)) / (unit * unit);
        const dead = clamp(1 - sumArea / bboxA);
        elHp.textContent = Math.round(hp).toLocaleString("en-US");
        elHpBar.style.transform = `scaleX(${clamp((hp - hpEnd) / (hp0 - hpEnd)) * 0.92 + 0.08})`;
        elDead.textContent = (dead * 100).toFixed(1) + "%";
        elPlaced.textContent = `${placed}/${n}`;
        elRatio.textContent = (hp / hpEnd).toFixed(2) + "×";
      }
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", readScroll);
    };
  }, [fp]);

  const toWork = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={wrapRef} className="scene" id="top" aria-label="Introduction: Viraj Shah, and a floorplan assembling as you scroll">
      <div className="scene-stick">
        <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />
        <div className="scene-vignette" aria-hidden="true" />

        <div className="scene-hero" data-hero>
          <div className="scene-portrait">
            <img src={`${import.meta.env.BASE_URL}img/viraj-bw.jpg`} alt="Portrait of Viraj Shah" fetchPriority="high" />
          </div>
          <p className="kicker">Robotics · FPGA hardware · Chip-design research</p>
          <h1 className="scene-name">
            <span>Viraj</span>
            <span>Shah</span>
          </h1>
          <p className="scene-tag">I build things, break them, and write down what I measured.</p>
          <p className="scene-meta">Cary, North Carolina · Green Level High School ’28</p>
        </div>

        <div className="scene-cue" data-cue aria-hidden="true">
          <span>Scroll</span>
          <i />
        </div>

        <div className="scene-caps">
          <div className="cap" data-from="0.13" data-to="0.36">
            <span className="cap-n">01 — Lots of pieces</span>
            <h2>
              Robots. An FPGA.
              <br />
              <em>A nonprofit.</em>
            </h2>
            <p>A research paper, a piano, a lathe. They don’t look like they belong in the same drawer.</p>
          </div>
          <div className="cap" data-from="0.38" data-to="0.64">
            <span className="cap-n">02 — The habit</span>
            <h2>
              Fit them tight.
              <br />
              <em>Keep wires short.</em>
            </h2>
            <p>Every project I take on gets the same treatment: no wasted space, and the parts that talk to each other sit close.</p>
          </div>
          <div className="cap" data-from="0.66" data-to="0.88">
            <span className="cap-n">03 — It fits</span>
            <h2>
              One person.
              <br />
              <em>Zero overlaps.</em>
            </h2>
            <p>These are the 100 real blocks of a chip-floorplanning benchmark, the same one my research runs on. Watch the numbers.</p>
          </div>
          <div className="cap cap-last" data-from="0.9" data-to="1.01">
            <span className="cap-n">Now the work</span>
            <a className="cap-link" href="#work" onClick={toWork}>
              See the projects <b aria-hidden="true">↓</b>
            </a>
          </div>
        </div>

        <div className="hud" ref={hudRef}>
          <div className="hud-row">
            <span className="hud-k">Total wire</span>
            <span className="hud-v" data-hpwl>—</span>
          </div>
          <div className="hud-bar" aria-hidden="true">
            <i data-hpbar />
          </div>
          <div className="hud-grid">
            <div>
              <span className="hud-k">vs. best</span>
              <span className="hud-s" data-ratio>—</span>
            </div>
            <div>
              <span className="hud-k">Empty</span>
              <span className="hud-s" data-dead>—</span>
            </div>
            <div>
              <span className="hud-k">Placed</span>
              <span className="hud-s" data-placed>—</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
