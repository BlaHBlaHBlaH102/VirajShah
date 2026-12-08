// Prints the PhaseCore design sweep. usage: node scripts/phasecore-sim.ts
import {
  GEOM, LAYER_W, R_BOND, DIE, DESIGN, boilingR, channels, coldPlatePeak, exitQuality, singlePhase, solveDie, twoPhase,
} from "../src/sim/phasecore.ts";

const Q = LAYER_W[0];
const f = (x: number, d = 1) => x.toFixed(d);

console.log(`\nSweep: hottest thermal layer, ${Q} W, exit quality ${DESIGN.exitQuality}`);
console.log("w×h µm    Tsat  dP kPa  dP/Psat  vapor m/s");
for (const [w, h] of [[100, 300], [150, 450], [200, 600], [200, 800], [300, 900]]) {
  for (const t of [60, 70, 80, 90]) {
    const r = twoPhase(Q, t, { w: w * 1e-6, h: h * 1e-6, wall: 100e-6 });
    console.log(`${w}×${h}`.padEnd(10), String(t).padEnd(5), f(r.dp / 1e3).padStart(6), f(r.fraction * 100).padStart(7) + "%", f(r.vaporVelocity, 0).padStart(8));
  }
}

const g = GEOM;
const tp = twoPhase(Q, DESIGN.tsat, g);
const sp = singlePhase(Q, g);
const b = boilingR(Q / DIE.side ** 2, DESIGN.tsat, g);
console.log("\nDesign point", g, DESIGN, channels(g));
console.log(`h_boil ${f(b.h, 0)} W/m²K  R_boil ${f((b.R / DIE.side ** 2) * 1000, 1)} mK/W  R_bond ${f((R_BOND / DIE.side ** 2) * 1000)} mK/W`);
console.log(`two-phase:    ${f(tp.mdot * 1000, 3)} g/s  dP ${f(tp.dp / 1e3, 2)} kPa  pump ${f(tp.pump * 1000, 2)} mW`);
console.log(`single-phase: ${f(sp.mdot * 1000, 3)} g/s  dP ${f(sp.dp / 1e3, 2)} kPa  pump ${f(sp.pump * 1000, 2)} mW  R ${f((sp.R / DIE.side ** 2) * 1000)} mK/W`);

console.log("\nPower  plate30  plate45  PhaseCore (peak die °C)  layer dP/Psat  max row quality");
for (const s of [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5]) {
  const die = solveDie("ai", s, 1);
  const x = Math.max(...exitQuality(die.heat));
  console.log(f(s).padEnd(6), f(coldPlatePeak(s, 30)).padStart(8), f(coldPlatePeak(s, 45)).padStart(9), f(die.max).padStart(10), f(twoPhase(Q * s, DESIGN.tsat, g).fraction * 100).padStart(18) + "%", f(x, 2).padStart(10));
}
