import { Reveal } from "../components/Reveal";

const base = import.meta.env.BASE_URL;

const AWARDS = [
  ["2025", "THOR East", "Champion", "9032"],
  ["2026", "Wake 2", "Champion", "9032"],
  ["2026", "Pembroke", "Champion", "9032"],
  ["2026", "World Championship, Archimedes", "Semifinalist", "9032"],
  ["2026", "Engineering Inspiration Award", "Award", "9032"],
  ["2026", "Innovation in Control Award", "Award", "9032"],
  ["2025", "Upcoming Rookies Award", "Award", "435"],
];

const BUILDS = [
  ["FormaldeGone", "A low-cost, real-time formaldehyde detector for homes: single-analyte sensing with a Winsen MQ-138 and an Arduino MKR 1010. Demoed and awarded at Duke Day 2026.", "https://docs.google.com/document/d/1Soy0RGT-rB3AG1HuGOz7kfW-OwwXf_bqYWWIe5qdspQ/edit?usp=sharing", "Read the paper"],
  ["Field microscope", "A low-cost microscope that uses AI to spot malarial strains in blood, built in Duke Ignite and presented at Duke Day 2024.", "", ""],
  ["Click With Confidence extension", "A zero-cost Chrome extension that scans email for fraud and returns a 0–100 risk score, tuned for seniors and live on the Chrome Web Store.", "", ""],
  ["Congressional App Challenge", "2nd place, NC 4th District (2024). D.I.N.G., a sustainability donation platform, and HurriHelp, AI-assisted disaster-relief coordination.", "", ""],
  ["Enhanci", "An AI accessibility tool for web developers, built in React with the Gemini API. Hackathon winner.", "", ""],
  ["Elite Build Labs", "A custom-PC business I founded: 50+ clients, spec to benchmark. Plus Nexus Sports Photography for local athletes.", "", ""],
];

export default function Build() {
  return (
    <section className="sec" id="build">
      <div className="wrap">
        <Reveal>
          <p className="kicker">The workbench</p>
          <h2 className="display-xl">
            Things I’ve <em>built</em>
          </h2>
        </Reveal>

        <div className="frc">
          <Reveal className="frc-main">
            <div className="frc-nums">
              <div>
                <span className="frc-no">435</span>
                <em>Mechanical lead</em>
              </div>
              <div>
                <span className="frc-no">9032</span>
                <em>Mechanical member</em>
              </div>
            </div>
            <h3>FIRST Robotics Competition</h3>
            <p>
              Chassis and power-system design against hard competition deadlines, prototyping challenges, and
              outreach, plus more than $1,000 raised to keep the teams on the field.
            </p>
          </Reveal>
          <Reveal delay={120} className="frc-awards">
            <ul>
              {AWARDS.map(([y, e, r, t]) => (
                <li key={e + t}>
                  <span>{y}</span>
                  <b>{e}</b>
                  <em>{r}</em>
                  <i>FRC {t}</i>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="builds">
          {BUILDS.map(([t, d, h, l], i) => (
            <Reveal key={t} delay={(i % 3) * 80} className="build">
              <span className="build-n">{String(i + 1).padStart(2, "0")}</span>
              <h4>{t}</h4>
              <p>{d}</p>
              {h && (
                <a href={h} target="_blank" rel="noopener noreferrer">
                  {l} ↗
                </a>
              )}
            </Reveal>
          ))}
        </div>

        <Reveal className="offclock">
          <div className="offclock-copy">
            <p className="kicker">Off the clock</p>
            <h3 className="display-serif">
              Hands in <em>wood</em>, eyes on a <em>lens</em>, fingers on a <em>keyboard</em>.
            </h3>
            <ul>
              <li><b>Woodworking &amp; woodturning.</b> “I can take boring planks of wood and turn them into something dynamic, expressive, and useful.”</li>
              <li><b>Photography.</b> “Since I was seven or eight, I would go out into my backyard and take photos of all my LEGO sets.” Today: Tanzania’s Serengeti, Tarangire and Ngorongoro, and sports photography.</li>
              <li><b>Piano.</b> National Guild Auditions, Superior / Superior+ since 2021, and a national feature in Guild Notes Magazine.</li>
              <li><b>Backcountry.</b> Hiking, rafting, skiing, camping, and a coin collection for the quiet days.</li>
            </ul>
          </div>
          <div className="trek">
            <img src={`${base}img/trek-3.jpg`} alt="Scouts overlooking a forested valley" loading="lazy" className="t3" />
            <img src={`${base}img/trek-2.jpg`} alt="Tents pitched in a mountain meadow at dusk" loading="lazy" className="t2" />
            <img src={`${base}img/trek-4.jpg`} alt="A scout climbing a granite crag" loading="lazy" className="t4" />
            <img src={`${base}img/trek-1.jpg`} alt="A troop on a trail below red rock formations" loading="lazy" className="t1" />
            <span className="trek-cap">Backcountry trek, July 2024</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
