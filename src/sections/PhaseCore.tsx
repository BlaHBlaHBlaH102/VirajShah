import { ReactNode } from "react";
import { Reveal } from "../components/Reveal";
import { useInView } from "../hooks";

// Exploded isometric stack. Every tier is a slab whose top face is a rhombus.
// Tiers are spaced further apart than a slab is tall, so nothing overlaps.
const CX = 150; // stack centre x
const W = 128; // half-width of the top face
const D = 60; // half-depth of the top face
const T = 14; // slab thickness
const STEP = 148; // vertical distance between tier centres
const TOP = 70; // centre y of the top tier
const LABEL_X = 330;

type Tier = { kind: "chip" | "thermal"; top: string; side: string; name: string; note: string; dies?: number };
const TIERS: Tier[] = [
  { kind: "chip", top: "#2F6BFF", side: "#1B3FA8", name: "AI compute", note: "chiplet tier", dies: 2 },
  { kind: "thermal", top: "#E7B98A", side: "#A9783F", name: "Thermal layer", note: "phase-change microchannels" },
  { kind: "chip", top: "#16C79A", side: "#0B8C6B", name: "Memory", note: "chiplet tier", dies: 2 },
  { kind: "thermal", top: "#E7B98A", side: "#A9783F", name: "Thermal layer", note: "phase-change microchannels" },
  { kind: "chip", top: "#FF5FA2", side: "#B53271", name: "Networking", note: "chiplet tier", dies: 1 },
];

function Slab({ i, t, children }: { i: number; t: Tier; children: ReactNode }) {
  const y = TOP + i * STEP;
  const x = CX;
  const left = `M${x} ${y + D} L${x - W} ${y} L${x - W} ${y + T} L${x} ${y + D + T} Z`;
  const right = `M${x} ${y + D} L${x + W} ${y} L${x + W} ${y + T} L${x} ${y + D + T} Z`;
  const face = `M${x} ${y - D} L${x + W} ${y} L${x} ${y + D} L${x - W} ${y} Z`;
  return (
    <g className="slab" style={{ ["--sd" as string]: `${(TIERS.length - 1 - i) * 150}ms` }}>
      <path d={left} fill={t.side} opacity="0.8" />
      <path d={right} fill={t.side} />
      <path d={face} fill={t.top} />
      {children}
    </g>
  );
}

function Die({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y - 13} l24 13 l-24 13 l-24 -13 Z`} fill="#fff" fillOpacity="0.38" stroke="#0A0A0B" strokeOpacity="0.35" />;
}

function Channels({ y }: { y: number }) {
  // lines run along the face's (W, D) edge and step across its (W, -D) edge
  const ts = [0.16, 0.28, 0.4, 0.52, 0.64, 0.76, 0.88];
  return (
    <g className="chan">
      {ts.map((t) => {
        const x0 = CX - W + t * W + 0.16 * W;
        const y0 = y - t * D + 0.16 * D;
        return <line key={t} x1={x0} y1={y0} x2={x0 + 0.68 * W} y2={y0 + 0.68 * D} />;
      })}
    </g>
  );
}

function Stack({ on }: { on: boolean }) {
  const H = TOP + (TIERS.length - 1) * STEP + D + T + 40;
  return (
    <svg
      viewBox={`0 0 560 ${H}`}
      className={`stack ${on ? "on" : ""}`}
      role="img"
      aria-label="Exploded isometric diagram of a 3D-IC stack: AI, memory and networking chiplet tiers separated by two thermal layers with phase-change microchannels."
    >
      {TIERS.map((t, i) => {
        const y = TOP + i * STEP;
        return (
          <Slab key={i} i={i} t={t}>
            {t.kind === "thermal" ? (
              <Channels y={y} />
            ) : t.dies === 1 ? (
              <Die x={CX} y={y} />
            ) : (
              <>
                <Die x={CX - 46} y={y} />
                <Die x={CX + 46} y={y} />
              </>
            )}
            <line x1={CX + W + 10} y1={y} x2={LABEL_X - 12} y2={y} className="st-lead" />
            <text x={LABEL_X} y={y - 3} className="st-name">
              {t.name}
            </text>
            <text x={LABEL_X} y={y + 19} className="st-note">
              {t.note}
            </text>
          </Slab>
        );
      })}
    </svg>
  );
}

export default function PhaseCore() {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  return (
    <section className="sec" id="phasecore">
      <div className="wrap phase-grid">
        <div ref={ref} className="phase-art">
          <Stack on={on} />
        </div>
        <div className="phase-copy">
          <Reveal>
            <p className="kicker">BP AFS Global STEM Innovators · University of Illinois Chicago · 2026</p>
            <h2 className="phase-title">
              Phase<em>Core</em>
            </h2>
            <p className="lede">
              In Apex, NC, residents are fighting a data center because the town is in a drought. Our
              answer, from a team of four: <i>“AI shouldn’t cost a community its clean water.”</i> We designed a
              3D-IC with the cooling built into the stack—chiplets separated by thermal layers, with
              phase-change microchannels in a sealed loop that takes in and gives off no water.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <ul className="phase-list">
              <li><b>Specialized chiplets</b>AI, memory and networking each on the process node that suits them.</li>
              <li><b>Dedicated thermal layers</b>Between every tier, freed from silicon so they can be copper or SiC.</li>
              <li><b>Phase-change microchannels</b>De-ionized water flashes to steam at the hot spots; vapor condenses and returns.</li>
              <li><b>Two deliverables</b>A unit-economics model for a 100 MW facility, and a physical 3D-IC prototype of cardboard tiers, etched microchannels and colored cooling lines.</li>
            </ul>
            <img className="build-img" src={`${import.meta.env.BASE_URL}img/phasecore-proto.jpg`} alt="The PhaseCore prototype: stacked cardboard chip tiers with a thermal layer showing red and blue cooling channels" loading="lazy" />
            <p className="phase-credit">With Luke Liu, Beckett Lim and Violet Sullivan · funded by BP</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
