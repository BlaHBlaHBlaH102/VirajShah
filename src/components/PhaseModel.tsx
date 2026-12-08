import { useEffect, useState } from "react";
import { Reveal } from "./Reveal";
import PhaseCompare from "./PhaseCompare";
import {
  DESIGN, DIE, GEOM, LAYER_W, R_BOND, TIER_W, VERSIONS, boilingR, channels, coldPlatePeak, singlePhase, solveDie, twoPhase, water,
} from "../sim/phasecore";

const area = DIE.side ** 2;
const ch = channels(GEOM);
const hot = twoPhase(LAYER_W[0], DESIGN.tsat, GEOM);
const one = singlePhase(LAYER_W[0], GEOM);
const rBond = (R_BOND / area) * 1000;
const rBoil = (boilingR(LAYER_W[0] / area, DESIGN.tsat, GEOM).R / area) * 1000;
const narrow = twoPhase(LAYER_W[0], DESIGN.tsat, { w: 100e-6, h: 300e-6, wall: 100e-6 });
const sat = water(DESIGN.tsat);
const um = (m: number) => Math.round(m * 1e6);
const kpa = (pa: number) => (pa / 1000).toFixed(pa < 1000 ? 2 : 1);

const ROWS: [string, string][] = [
  [
    "Heat flux (assumed)",
    `AI ${TIER_W.ai} W, networking ${TIER_W.net} W, memory ${TIER_W.mem} W, logic ${TIER_W.io} W on 20 × 20 mm tiers. The AI die averages ${TIER_W.ai / 4} W/cm², with four hotspots at 2.5× that.`,
  ],
  [
    "Channel dimensions",
    `${ch.n} channels per layer, ${um(GEOM.w)} × ${um(GEOM.h)} µm, ${um(GEOM.wall)} µm copper walls, 20 mm long.`,
  ],
  [
    "Coolant flow",
    `De-ionized water boiling at ${DESIGN.tsat} °C (a sealed loop at ${(sat.P / 1000).toFixed(0)} kPa, below atmosphere), leaving ${DESIGN.exitQuality * 100}% vapor by mass. Hottest layer: ${(hot.mdot * 1000).toFixed(2)} g/s.`,
  ],
  [
    "Pressure drop",
    `${LAYER_W.map((q) => kpa(twoPhase(q, DESIGN.tsat, GEOM).dp)).join(" / ")} kPa across the three layers. Vapor leaves the hottest one at about ${hot.vaporVelocity.toFixed(0)} m/s.`,
  ],
  [
    "Thermal resistance",
    `Die to boiling water: ${rBond.toFixed(0)} mK/W for the bond + ${rBoil.toFixed(0)} mK/W for boiling = ${(rBond + rBoil).toFixed(0)} mK/W.`,
  ],
  [
    "Versus single-phase",
    `Pumped liquid water in the same channels needs ${(one.mdot / hot.mdot).toFixed(0)}× the flow for a 10 °C rise.`,
  ],
];

// ── comparison chart ──
const SCALES = Array.from({ length: 16 }, (_, i) => 0.5 + i * 0.1);
const SERIES = [
  { key: "pc", label: "Team design, boiling at 60 °C", cls: "l-pc" },
  { key: "next", label: "Next iteration (modelled)", cls: "l-next" },
  { key: "dry", label: "Cold plate, 45 °C water (dry cooler)", cls: "l-dry" },
  { key: "wet", label: "Cold plate, 30 °C water (cooling tower)", cls: "l-wet" },
] as const;
type Point = { s: number; pc: number; next: number; dry: number; wet: number };

const X0 = 44, X1 = 408, Y0 = 268, Y1 = 14, TLO = 40, THI = 140;
const px = (s: number) => X0 + ((s - 0.5) / 1.5) * (X1 - X0);
const py = (t: number) => Y0 - ((t - TLO) / (THI - TLO)) * (Y0 - Y1);

function Chart({ scale }: { scale: number }) {
  const [pts, setPts] = useState<Point[]>([]);
  useEffect(() => {
    // solve after first paint so the tab opens immediately
    const id = setTimeout(() => {
      setPts(
        SCALES.map((s) => ({
          s,
          pc: solveDie("ai", s, 1).max,
          next: solveDie("ai", s, 0.5, VERSIONS.v2.boost).max, // the AI die stays the hottest in both versions
          dry: coldPlatePeak(s, 45),
          wet: coldPlatePeak(s, 30),
        })),
      );
    }, 60);
    return () => clearTimeout(id);
  }, []);
  const now = pts.length ? pts.reduce((a, b) => (Math.abs(b.s - scale) < Math.abs(a.s - scale) ? b : a)) : null;
  return (
    <figure className="pc-chart">
      <figcaption>Hottest die temperature as chip power rises</figcaption>
      <svg viewBox="0 0 420 300" role="img" aria-label="Line chart comparing peak die temperature of both PhaseCore versions and two cold plate setups from 0.5 to 2 times design power.">
        {[40, 60, 80, 100, 120, 140].map((t) => (
          <g key={t}>
            <line x1={X0} x2={X1} y1={py(t)} y2={py(t)} className="grid" />
            <text x={X0 - 6} y={py(t) + 4} textAnchor="end">{t}°</text>
          </g>
        ))}
        {[0.5, 1, 1.5, 2].map((s) => (
          <text key={s} x={px(s)} y={Y0 + 18} textAnchor="middle">{s}×</text>
        ))}
        <line x1={X0} x2={X1} y1={py(95)} y2={py(95)} className="limit" />
        <text x={X1} y={py(95) + 14} textAnchor="end" className="limit-t">≈95 °C silicon ceiling</text>
        {pts.length > 0 &&
          SERIES.map((l) => (
            <polyline key={l.key} className={l.cls} points={pts.map((p) => `${px(p.s)},${py(p[l.key])}`).join(" ")} />
          ))}
        {now && (
          <g>
            <line x1={px(scale)} x2={px(scale)} y1={Y1} y2={Y0} className="now" />
            {SERIES.map((l) => (
              <circle key={l.key} cx={px(scale)} cy={py(now[l.key])} r="4" className={l.cls} />
            ))}
          </g>
        )}
      </svg>
      <ul className="pc-legend">
        {SERIES.map((l) => (
          <li key={l.key} className={l.cls}>
            <i />
            {l.label}
            <b>{now ? `${now[l.key].toFixed(0)} °C` : "…"}</b>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export default function PhaseModel({ scale, setScale }: { scale: number; setScale: (s: number) => void }) {
  const base = import.meta.env.BASE_URL;
  return (
    <div className="wrap pc-model">
      <Reveal>
        <h3 className="sub-h">The numbers</h3>
        <p className="pc-claim">A proposed architecture with a physical proof-of-concept. Not a demonstrated thermal solution.</p>
        <p className="lede">
          Our prototype is cardboard: it shows where the layers and cooling lines go, and says nothing about temperature.
          To see what the idea might do, here is a first-pass model, added after the program. Every input is an
          assumption, and nothing below was measured.
        </p>
      </Reveal>

      <div className="pc-grid">
        <Reveal>
          <dl className="pc-rows">
            {ROWS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <Reveal delay={80}>
          <Chart scale={scale} />
          <label className="pc-slider">
            <span>Chip power <b>{scale.toFixed(1)}×</b></span>
            <input type="range" min="0.5" max="2" step="0.1" value={scale} onChange={(e) => setScale(Number(e.target.value))} />
          </label>
        </Reveal>
      </div>

      <Reveal>
        <div className="pc-findings">
          <div>
            <h4>Vapor is the hard part</h4>
            <p>
              Water boiling at 60 °C makes steam about {(Math.round(sat.rl / sat.rv / 500) * 500).toLocaleString("en-US")}×
              thinner than the liquid. In 100 × 300 µm channels the pressure drop would be {narrow.fraction.toFixed(1)}×
              the loop’s whole pressure. Tripling both dimensions brings it down to {Math.round(hot.fraction * 100)}%.
            </p>
          </div>
          <div>
            <h4>Stack order matters</h4>
            <p>
              With the AI die on top, only one thermal layer touches it, so that layer takes {LAYER_W[0]} of the stack’s
              320 W. The other two take {LAYER_W[1]} W and {LAYER_W[2]} W.
            </p>
          </div>
          <div>
            <h4>The team design doesn’t win</h4>
            <p>
              At design power both cold plates run cooler. Its curve is flatter: it passes the dry cold plate just above
              1.1×, already near 93 °C, and the tower-fed one only near 1.7×, past 100 °C.
            </p>
          </div>
        </div>
        <p className="pc-fine">
          Not modelled: critical heat flux, flow instability, the manifolds and condenser, and how signals would cross a
          thermal layer over 1 mm thick. Correlations: Shah–London, Cooper, Lockhart–Martinelli (Mishima–Hibiki), Zivi,
          with a 2-D conduction solve on each die. The cold-plate baseline keeps the same dies and hotspots, drops the
          thermal layers, and assumes 0.05 K/W for the plate plus 0.05 K/W for the interface material.
        </p>
      </Reveal>

      <PhaseCompare scale={scale} setScale={setScale} />

      <Reveal>
        <h3 className="sub-h">The economic case we pitched</h3>
        <p className="pc-fine pc-econ-note">
          For one 100 MW facility. The 62% cut is the team’s assumption; the model above does not establish it.
        </p>
        <ol className="pc-econ">
          <li><b>30 MW</b>spent on cooling, at a 30% share</li>
          <li><b>19 MW</b>freed if PhaseCore cut that by 62%</li>
          <li><b>166 GWh</b>a year</li>
          <li><b>≈$9M</b>a year at $0.055 per kWh</li>
        </ol>
      </Reveal>

      <Reveal>
        <h3 className="sub-h">From the working process</h3>
        <div className="pc-process">
          <figure>
            <img src={`${base}img/pc-board.jpg`} alt="Team brainstorm board with sticky notes, chosen sustainability goals and an impact-versus-effort matrix" loading="lazy" />
            <figcaption>Ranking ideas by impact and effort</figcaption>
          </figure>
          <figure>
            <img src={`${base}img/pc-sketch.jpg`} alt="Hand-drawn prototype plan with a materials list and dimensioned sketches of the layered chip model" loading="lazy" />
            <figcaption>Planning the cardboard prototype</figcaption>
          </figure>
        </div>
      </Reveal>
    </div>
  );
}
