import { useDeferredValue, useState } from "react";
import { Reveal } from "../components/Reveal";
import PhaseStack, { HEAT_STOPS, T_MAX, T_MIN } from "../components/PhaseStack";
import PhaseModel from "../components/PhaseModel";
import { useInView } from "../hooks";

export default function PhaseCore() {
  const [ref, on] = useInView<HTMLDivElement>(0.1);
  const [sim, setSim] = useState(true);
  const [scale, setScale] = useState(1);
  const shown = useDeferredValue(scale);
  return (
    <section className="sec" id="phasecore">
      <div className="wrap phase-grid">
        <div ref={ref} className="phase-art">
          <div className="pc-toggle" role="group" aria-label="Diagram view">
            <button aria-pressed={!sim} onClick={() => setSim(false)}>Architecture</button>
            <button aria-pressed={sim} onClick={() => setSim(true)}>Simulation</button>
          </div>
          <PhaseStack on={on} sim={sim} scale={shown} />
          <div className={`pc-under ${sim ? "" : "off"}`}>
            <label className="pc-slider">
              <span>Chip power <b>{scale.toFixed(1)}×</b></span>
              <input type="range" min="0.5" max="2" step="0.1" value={scale} onChange={(e) => setScale(Number(e.target.value))} />
            </label>
            <div className="pc-key">
              <span>{T_MIN} °C</span>
              <i style={{ background: `linear-gradient(90deg,${HEAT_STOPS.join(",")})` }} />
              <span>{T_MAX} °C</span>
            </div>
            <p>Modelled, not measured. Dies: temperature. Copper layers: water turning from liquid (blue) to vapor (orange).</p>
          </div>
        </div>
        <div className="phase-copy">
          <Reveal>
            <p className="kicker">BP AFS Global STEM Innovators · University of Illinois Chicago · 2026</p>
            <h2 className="phase-title">
              Phase<em>Core</em>
            </h2>
            <p className="lede">
              In Apex, NC, residents are fighting a data center because the town is in a drought. My team of four believes <i>“AI shouldn’t cost a community its clean water.”</i> We proposed a 3D-IC with the cooling built into the stack. Thermal layers separate the chiplets, and their phase-change microchannels run in a sealed loop that takes in and gives off no water.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <ul className="phase-list">
              <li><b>Specialized chiplets</b>AI, memory and networking each on the process node that suits them.</li>
              <li><b>Dedicated thermal layers</b>Between every tier, freed from silicon so they can be copper or SiC.</li>
              <li><b>Phase-change microchannels</b>Chip heat turns part of the de-ionized water to vapor, which condenses and returns.</li>
              <li><b>A change from feedback</b>Shafin Amin of MIT Lincoln Laboratory pointed out that these chips don’t run hot enough to boil all the water, so we restructured the loop around partial boiling.</li>
              <li><b>Two deliverables</b>A unit-economics model for a 100 MW facility, and a physical 3D-IC prototype of cardboard tiers, etched microchannels and colored cooling lines.</li>
            </ul>
            <img className="build-img" src={`${import.meta.env.BASE_URL}img/phasecore-proto.jpg`} alt="The PhaseCore prototype: stacked cardboard chip tiers with a thermal layer showing red and blue cooling channels" loading="lazy" />
            <p className="phase-credit">With Luke Liu, Beckett Lim and Violet Sullivan · 2nd place, best intern presentation · funded by BP</p>
          </Reveal>
        </div>
      </div>
      <PhaseModel scale={shown} setScale={setScale} />
    </section>
  );
}
