/**
 * PhaseCore first-pass thermal model: 1-D channel correlations plus a 2-D die temperature solve.
 * Every input is an assumption chosen for illustration. Nothing here was measured, and it is not CFD.
 * Correlations: Shah & London (laminar rectangular duct), Cooper (nucleate boiling),
 * Lockhart–Martinelli with the Mishima–Hibiki constant (two-phase friction), Zivi (void fraction).
 * Not modelled: critical heat flux, flow instability, vapor compressibility, manifolds, the condenser.
 */

// Saturated water: T °C, P kPa, rhoL, rhoV kg/m³, hfg J/kg, cpL J/kgK, kL W/mK, muL, muV µPa·s
const SAT = [
  [50, 12.35, 988.0, 0.0831, 2382e3, 4181, 0.644, 547, 10.6],
  [60, 19.95, 983.2, 0.1304, 2358e3, 4185, 0.654, 466, 10.9],
  [70, 31.2, 977.8, 0.1984, 2333e3, 4190, 0.663, 404, 11.3],
  [80, 47.41, 971.8, 0.2937, 2308e3, 4197, 0.67, 354, 11.6],
  [90, 70.18, 965.3, 0.4239, 2283e3, 4205, 0.675, 314, 12.0],
  [100, 101.42, 958.4, 0.5981, 2256e3, 4216, 0.679, 282, 12.3],
];

export function water(T: number) {
  const i = Math.max(0, Math.min(SAT.length - 2, Math.floor((T - SAT[0][0]) / 10)));
  const t = (T - SAT[i][0]) / 10;
  const v = SAT[i].map((a, k) => a + (SAT[i + 1][k] - a) * t);
  return { P: v[1] * 1e3, rl: v[2], rv: v[3], hfg: v[4], cp: v[5], k: v[6], ml: v[7] * 1e-6, mv: v[8] * 1e-6 };
}

export const DIE = { side: 0.02 }; // 20 mm × 20 mm tiers
export type Geometry = { w: number; h: number; wall: number };
export const GEOM: Geometry = { w: 300e-6, h: 900e-6, wall: 100e-6 };
export const DESIGN = { tsat: 60, exitQuality: 0.3 };
export const R_BOND = 1.0e-5; // die-to-thermal-layer bond, m²K/W (0.1 cm²K/W)
const K_CU = 390;

/** Power of each compute tier at 1×, watts over 4 cm². Order matches the team's stack. */
export const TIER_W = { ai: 200, net: 60, mem: 20, io: 40 };
/** Heat each of the three thermal layers collects (top die and bottom die each have one neighbor). */
export const LAYER_W = [TIER_W.ai + TIER_W.net / 2, TIER_W.net / 2 + TIER_W.mem / 2, TIER_W.mem / 2 + TIER_W.io];

export function channels(g: Geometry) {
  const n = Math.floor(DIE.side / (g.w + g.wall));
  const flowArea = n * g.w * g.h;
  const Dh = (2 * g.w * g.h) / (g.w + g.h);
  const a = Math.min(g.w, g.h) / Math.max(g.w, g.h);
  const fRe = 96 * (1 - 1.3553 * a + 1.9467 * a ** 2 - 1.7012 * a ** 3 + 0.9564 * a ** 4 - 0.2537 * a ** 5);
  const Nu = 8.235 * (1 - 2.0421 * a + 3.0853 * a ** 2 - 2.4765 * a ** 3 + 1.0578 * a ** 4 - 0.1861 * a ** 5);
  return { n, flowArea, Dh, fRe, Nu };
}

/** Wetted area per unit footprint, counting the two channel walls as fins. */
function areaRatio(hc: number, g: Geometry) {
  const m = Math.sqrt((2 * hc) / (K_CU * g.wall));
  const eta = Math.tanh(m * g.h) / (m * g.h);
  return (g.w + 2 * eta * g.h) / (g.w + g.wall);
}

/** Boiling resistance per unit footprint (m²K/W) at footprint heat flux q (W/m²). */
export function boilingR(q: number, tsat: number, g: Geometry) {
  const f = water(tsat);
  const ch = channels(g);
  const hl = (ch.Nu * f.k) / ch.Dh;
  const pr = f.P / 22.064e6;
  let hc = hl;
  for (let i = 0; i < 12; i++) {
    const qw = q / areaRatio(hc, g);
    const cooper = 55 * pr ** 0.12 * (-Math.log10(pr)) ** -0.55 * 18 ** -0.5 * qw ** 0.67;
    hc = (hc + Math.max(hl, cooper)) / 2;
  }
  return { h: hc, R: 1 / (hc * areaRatio(hc, g)) };
}

const friction = (G: number, mu: number, rho: number, Dh: number, fRe: number) => {
  if (G <= 0) return 0;
  const Re = (G * Dh) / mu;
  const f = Re < 2000 ? fRe / Re : 0.316 * Re ** -0.25;
  return ((f / Dh) * G * G) / (2 * rho);
};

/** Two-phase pressure drop (Pa) for one thermal layer taking Q watts, saturated liquid in. */
export function twoPhase(Q: number, tsat: number, g: Geometry, xOut = DESIGN.exitQuality) {
  const f = water(tsat);
  const ch = channels(g);
  const mdot = Q / (xOut * f.hfg);
  const G = mdot / ch.flowArea;
  const C = 21 * (1 - Math.exp(-319 * ch.Dh));
  const N = 60;
  let dp = 0;
  for (let i = 0; i < N; i++) {
    const x = (xOut * (i + 0.5)) / N;
    const l = friction(G * (1 - x), f.ml, f.rl, ch.Dh, ch.fRe);
    const v = friction(G * x, f.mv, f.rv, ch.Dh, ch.fRe);
    dp += (l + C * Math.sqrt(l * v) + v) * (DIE.side / N);
  }
  const alpha = 1 / (1 + ((1 - xOut) / xOut) * (f.rv / f.rl) ** (2 / 3));
  dp += G * G * (xOut ** 2 / (f.rv * alpha) + (1 - xOut) ** 2 / (f.rl * (1 - alpha)) - 1 / f.rl);
  const vaporVelocity = (G * xOut) / (f.rv * alpha);
  return { mdot, G, dp, fraction: dp / f.P, vaporVelocity, pump: (dp * mdot) / f.rl };
}

/** Single-phase water in the same channels, sized for a fixed coolant temperature rise. */
export function singlePhase(Q: number, g: Geometry, rise = 10, tMean = 60) {
  const f = water(tMean);
  const ch = channels(g);
  const mdot = Q / (f.cp * rise);
  const G = mdot / ch.flowArea;
  const dp = friction(G, f.ml, f.rl, ch.Dh, ch.fRe) * DIE.side;
  const h = (ch.Nu * f.k) / ch.Dh;
  return { mdot, dp, R: 1 / (h * areaRatio(h, g)), pump: (dp * mdot) / f.rl };
}

// ── 2-D die solve ──
export const N = 32;
export type TierKind = keyof typeof TIER_W;

/** Normalised power map (sums to 1). AI has four compute clusters; networking is edge-heavy. */
export function powerMap(kind: TierKind): Float64Array {
  const m = new Float64Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const v = (j + 0.5) / N;
      let w = 1;
      if (kind === "ai") {
        const hot = [0.3, 0.7].some((a) => Math.abs(u - a) < 0.1) && [0.3, 0.7].some((b) => Math.abs(v - b) < 0.1);
        w = hot ? 3.5 : 1;
      } else if (kind === "net") {
        w = Math.min(u, v, 1 - u, 1 - v) < 0.14 ? 2.6 : 0.7;
      } else if (kind === "mem") {
        w = Math.floor(v * 8) % 2 ? 0.7 : 1.3;
      } else {
        w = u < 0.25 ? 2 : 0.8;
      }
      m[j * N + i] = w;
    }
  }
  const s = m.reduce((a, b) => a + b, 0);
  return m.map((x) => x / s);
}

/**
 * Steady temperature of a die: lateral conduction in the die + copper base, and a sink at
 * `tSink` through `R` (m²K/W). Gauss–Seidel with over-relaxation.
 */
function field(map: Float64Array, Q: number, R: number, tSink: number) {
  const sink = DIE.side ** 2 / (N * N) / R;
  const lat = K_CU * 200e-6 + 130 * 100e-6; // W/K per square: copper base + silicon die
  const T = new Float64Array(N * N).fill(tSink + (Q * R) / DIE.side ** 2);
  for (let it = 0; it < 160; it++) {
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = j * N + i;
        let num = map[k] * Q + sink * tSink;
        let den = sink;
        if (i > 0) (num += lat * T[k - 1]), (den += lat);
        if (i < N - 1) (num += lat * T[k + 1]), (den += lat);
        if (j > 0) (num += lat * T[k - N]), (den += lat);
        if (j < N - 1) (num += lat * T[k + N]), (den += lat);
        T[k] += 1.7 * (num / den - T[k]);
      }
    }
  }
  const heat = T.map((t) => sink * (t - tSink)); // W into the sink, per cell
  let max = 0;
  for (const t of T) max = Math.max(max, t);
  return { T, heat, max };
}

/**
 * A die cooled by a boiling layer. `share` is the fraction of its heat that goes into that layer.
 * `boost` multiplies boiling heat transfer (an assumed effect of a porous wall coating).
 */
export function solveDie(kind: TierKind, scale: number, share: number, boost = 1) {
  const Q = TIER_W[kind] * scale * share;
  const R = R_BOND + boilingR(Math.max(2e4, Q / DIE.side ** 2), DESIGN.tsat, GEOM).R / boost;
  return field(powerMap(kind), Q, R, DESIGN.tsat);
}

// ── Conventional baseline: same dies, no thermal layers, one cold plate on top of the AI die ──
export const PLATE = { rPlate: 0.05, rTim: 0.05, rInterface: 0.033 }; // K/W
export function coldPlatePeak(scale: number, coolant: number) {
  const p = [TIER_W.ai, TIER_W.net, TIER_W.mem, TIER_W.io].map((w) => w * scale);
  const total = p.reduce((a, b) => a + b, 0);
  const r = PLATE.rPlate + PLATE.rTim;
  // AI die, next to the plate: same hotspot map and solver as above; the heat from the dies below raises its floor
  const ai = field(powerMap("ai"), p[0], r * DIE.side ** 2, coolant + (total - p[0]) * r).max;
  // bottom die: all the way down through the stack
  let far = coolant + total * r;
  let below = total;
  for (let i = 0; i < p.length - 1; i++) {
    below -= p[i];
    far += below * PLATE.rInterface;
  }
  return Math.max(ai, far);
}

/** Exit vapor quality of each channel row (flow along +i), with flow split evenly between rows. */
export function exitQuality(heat: Float64Array, tsat = DESIGN.tsat, target = DESIGN.exitQuality) {
  const total = heat.reduce((a, b) => a + b, 0);
  const mean = total / N;
  return Array.from({ length: N }, (_, j) => {
    let q = 0;
    for (let i = 0; i < N; i++) q += heat[j * N + i];
    return mean > 0 ? target * (q / mean) : 0;
  });
}

// ── Two versions of the stack, top to bottom, with a thermal layer between each pair of dies ──
// A die with a layer on both sides sends half its heat each way.
export const VERSIONS = {
  v1: { name: "Team design", boost: 1, dies: [["ai", 1], ["net", 0.5], ["mem", 0.5], ["io", 1]] },
  v2: { name: "Next iteration", boost: 2, dies: [["net", 1], ["ai", 0.5], ["mem", 0.5], ["io", 1]] },
} satisfies Record<string, { name: string; boost: number; dies: [TierKind, number][] }>;
export type Version = keyof typeof VERSIONS;

export function simulate(version: Version, scale: number, boost: number = VERSIONS[version].boost) {
  const order = VERSIONS[version].dies as [TierKind, number][];
  const dies = order.map(([kind, share]) => ({ kind, share, ...solveDie(kind, scale, share, boost) }));
  const layers = [0, 1, 2].map((i) => {
    const heat = dies[i].heat.map((q, k) => q + dies[i + 1].heat[k]);
    const Q = heat.reduce((a, b) => a + b, 0);
    return { Q, x: exitQuality(heat), dp: twoPhase(Q, DESIGN.tsat, GEOM).dp };
  });
  return { dies, layers, hottest: Math.max(...dies.map((d) => d.max)) };
}
