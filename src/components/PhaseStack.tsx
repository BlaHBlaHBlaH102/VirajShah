import { useId, useMemo } from "react";
import { DESIGN, N, TIER_W, TierKind, VERSIONS, Version, simulate } from "../sim/phasecore";
import { prefersReducedMotion } from "../hooks";

// Exploded isometric seven-tier stack. STEP is larger than a slab is tall, so tiers never overlap.
const CX = 150;
const W = 128; // half-width of the top face
const D = 46; // half-depth of the top face
const T = 12; // slab thickness
const STEP = 116;
const TOP = 60;
const LABEL_X = 316;

const DIES: Record<TierKind, { name: string; note: string; top: string; side: string; dies: number }> = {
  ai: { name: "AI accelerator", note: "compute die", top: "#2F6BFF", side: "#1B3FA8", dies: 2 },
  net: { name: "Networking", note: "interconnect", top: "#FF5FA2", side: "#B53271", dies: 1 },
  mem: { name: "Memory", note: "chiplet tier", top: "#16C79A", side: "#0B8C6B", dies: 2 },
  io: { name: "Logic / I/O", note: "base tier", top: "#9B7BFF", side: "#5B3FB5", dies: 1 },
};
type Tier = { kind: "chip"; die: TierKind; index: number } | { kind: "thermal"; layer: number };
const tiersOf = (version: Version) =>
  VERSIONS[version].dies.flatMap(([die], i): Tier[] => {
    const chip: Tier = { kind: "chip", die: die as TierKind, index: i };
    return i ? [{ kind: "thermal", layer: i - 1 }, chip] : [chip];
  });

const cache = new Map<string, ReturnType<typeof simulate>>();
/** Memoised so the diagrams and the comparison table share one solve per setting. */
export function solved(version: Version, scale: number, boost: number = VERSIONS[version].boost) {
  const key = `${version}:${scale}:${boost}`;
  let r = cache.get(key);
  if (!r) cache.set(key, (r = simulate(version, scale, boost)));
  return r;
}
const COPPER = { top: "#E7B98A", side: "#A9783F" };

// ── colour scales ──
export const T_MIN = DESIGN.tsat;
export const T_MAX = 110;
export const HEAT_STOPS = ["#2b1d6e", "#7a1f8a", "#d6425a", "#f98e2b", "#ffe66b"];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function ramp(stops: string[], t: number) {
  const x = Math.max(0, Math.min(0.9999, t)) * (stops.length - 1);
  const i = Math.floor(x);
  const a = rgb(stops[i]);
  const b = rgb(stops[i + 1]);
  return a.map((v, k) => Math.round(v + (b[k] - v) * (x - i)));
}
const vaporColor = (x: number) => `rgb(${ramp(["#2A8BE8", "#BFE0FF", "#FF7A3D"], x / 0.33).join(",")})`;

function heatImage(field: Float64Array) {
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(N, N);
  for (let k = 0; k < field.length; k++) {
    const [r, g, b] = ramp(HEAT_STOPS, (field[k] - T_MIN) / (T_MAX - T_MIN));
    img.data.set([r, g, b, 255], k * 4);
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

// face coordinates: u runs along the coolant flow, v across the channels
const at = (y: number, u: number, v: number) => [CX - W + (u + v) * W, y + (u - v) * D];

function Channels({ y, x, id }: { y: number; x?: number[]; id: string }) {
  const rows = [0.1, 0.23, 0.36, 0.5, 0.64, 0.77, 0.9];
  const still = prefersReducedMotion();
  return (
    <g className={x ? "chan sim" : "chan"}>
      {rows.map((v, n) => {
        const [x0, y0] = at(y, 0.08, v);
        const [x1, y1] = at(y, 0.92, v);
        const q = x ? x[Math.floor(v * N)] : 0;
        const gid = `${id}-${n}`;
        return (
          <g key={v}>
            {x && (
              <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={x0} y1={y0} x2={x1} y2={y1}>
                <stop offset="0" stopColor={vaporColor(0)} />
                <stop offset="0.5" stopColor={vaporColor(q / 2)} />
                <stop offset="1" stopColor={vaporColor(q)} />
              </linearGradient>
            )}
            <line x1={x0} y1={y0} x2={x1} y2={y1} style={x ? { stroke: `url(#${gid})` } : undefined} />
            {x && !still && n % 2 === 0 && (
              // a bubble that grows as it travels: more vapor toward the outlet
              <circle r="1" fill="#fff" opacity="0.85">
                <animate attributeName="cx" values={`${x0};${x1}`} dur="2.2s" begin={`${n * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="cy" values={`${y0};${y1}`} dur="2.2s" begin={`${n * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="r" values={`0.5;${1 + q * 11}`} dur="2.2s" begin={`${n * 0.3}s`} repeatCount="indefinite" />
              </circle>
            )}
          </g>
        );
      })}
    </g>
  );
}

type Props = { on: boolean; sim: boolean; scale: number; version?: Version; against?: Version };

export default function PhaseStack({ on, sim, scale, version = "v1", against }: Props) {
  const id = useId().replace(/:/g, "");
  const result = solved(version, scale);
  const ref = against ? solved(against, scale) : null;
  const images = useMemo(() => result.dies.map((d) => heatImage(d.T)), [result]);
  const tiers = tiersOf(version);
  const H = TOP + (tiers.length - 1) * STEP + D + T + 16;
  return (
    <svg
      viewBox={`0 0 540 ${H}`}
      className={`stack ${on ? "on" : ""}`}
      role="img"
      aria-label={
        sim
          ? `${VERSIONS[version].name}: simulated temperatures at ${scale} times design power. Hottest die ${result.hottest.toFixed(0)} degrees Celsius.`
          : "Exploded isometric diagram of the proposed 3D-IC: AI, networking, memory and logic tiers separated by three thermal layers with phase-change microchannels."
      }
    >
      {tiers.map((t, i) => {
        const y = TOP + i * STEP;
        const c = t.kind === "chip" ? DIES[t.die] : COPPER;
        const layer = t.kind === "thermal" ? result.layers[t.layer] : null;
        let note = t.kind === "chip" ? DIES[t.die].note : "phase-change channels";
        let delta = 0;
        if (sim && t.kind === "chip") {
          const peak = result.dies[t.index].max;
          note = `${peak.toFixed(0)} °C peak`;
          const was = ref?.dies.find((d) => d.kind === t.die);
          if (was) delta = Math.round(peak) - Math.round(was.max);
          else note += ` · ${Math.round(TIER_W[t.die] * scale)} W`;
        } else if (sim) {
          note = `${layer!.Q.toFixed(0)} W in · ${(layer!.dp / 1000).toFixed(1)} kPa drop`;
        }
        return (
          <g key={i} className="slab" style={{ ["--sd" as string]: `${(tiers.length - 1 - i) * 110}ms` }}>
            <path d={`M${CX} ${y + D} L${CX - W} ${y} v${T} L${CX} ${y + D + T} Z`} fill={c.side} opacity="0.8" />
            <path d={`M${CX} ${y + D} L${CX + W} ${y} v${T} L${CX} ${y + D + T} Z`} fill={c.side} />
            <path
              d={`M${CX} ${y - D} L${CX + W} ${y} L${CX} ${y + D} L${CX - W} ${y} Z`}
              fill={t.kind === "thermal" && sim ? "#2A1A10" : c.top}
            />
            {t.kind === "thermal" ? (
              <Channels y={y} x={sim ? layer!.x : undefined} id={`${id}-${t.layer}`} />
            ) : sim ? (
              <image
                href={images[t.index]}
                width="1"
                height="1"
                preserveAspectRatio="none"
                transform={`matrix(${W} ${D} ${W} ${-D} ${CX - W} ${y})`}
              />
            ) : (
              (DIES[t.die].dies === 2 ? [-46, 46] : [0]).map((dx) => (
                <path key={dx} d={`M${CX + dx} ${y - 11} l24 11 l-24 11 l-24 -11 Z`} fill="#fff" fillOpacity="0.38" stroke="#0A0A0B" strokeOpacity="0.35" />
              ))
            )}
            <line x1={CX + W + 8} y1={y} x2={LABEL_X - 10} y2={y} className="st-lead" />
            <text x={LABEL_X} y={y - 3} className="st-name">
              {t.kind === "chip" ? DIES[t.die].name : "Thermal layer"}
            </text>
            <text x={LABEL_X} y={y + 18} className={`st-note ${sim ? "num" : ""}`}>
              {note}
              {delta !== 0 && (
                <tspan className={delta < 0 ? "better" : "worse"}>
                  {"  "}
                  {delta < 0 ? "▼" : "▲"} {Math.abs(delta)}°
                </tspan>
              )}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
