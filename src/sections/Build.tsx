import { Reveal } from "../components/Reveal";

const base = import.meta.env.BASE_URL;

const AWARDS = [
  ["2025", "THOR East", "Champion", "9032"],
  ["2026", "Wake 2", "Champion", "9032"],
  ["2026", "Pembroke", "Champion", "9032"],
  ["2026", "NC State Championship", "Finalist", "9032"],
  ["2026", "World Championship, Archimedes", "Semifinalist", "9032"],
  ["2026", "Engineering Inspiration Award", "Award", "9032"],
  ["2026", "Innovation in Control Award", "Won twice", "9032"],
  ["2025", "Upcoming Rookies Award", "Award", "435"],
];

const BUILDS: [string, string, string, string][] = [
  [
    "Click With Confidence extension",
    "A free Chrome extension that scans an email for fraud and hands back a 0–100 risk score, tuned for seniors and live on the Chrome Web Store.",
    "https://chromewebstore.google.com/detail/click-with-confidence/oclpjnggcfcebbkmnifhocnaallljhpa",
    "Chrome Web Store",
  ],
  [
    "Duke Ignite prototypes",
    "Working “Water” and “Light” prototypes, presented at Duke Day 2023 and 2024. The Water prototype won Best Prototype from Duke’s Pratt School of Bioengineering, and a low-cost field microscope uses AI to spot malarial strains in blood.",
    "",
    "",
  ],
  [
    "Congressional App Challenge",
    "2nd place, NC 4th District (2024). D.I.N.G. is a donation platform that cuts waste and connects a community; HurriHelp coordinates disaster relief with AI.",
    "",
    "",
  ],
  [
    "PrePaze Academy curriculum",
    "I wrote the robotics, AI and PC-building curriculum, then taught it: 50+ instructional hours to 100+ students.",
    "",
    "",
  ],
];

export default function Build() {
  return (
    <section className="sec" id="build">
      <div className="wrap">
        <Reveal>
          <p className="kicker">Robotics &amp; builds</p>
          <h2 className="display-xl">
            Things I’ve <em>built</em>
          </h2>
        </Reveal>

        <Reveal className="scene-story">
          <div>
            <h3>
              One yellow ball, one red button, and <em>total chaos</em>
            </h3>
            <p>
              A yellow foam ball sailed across the field at the 2026 North Carolina state championship and, with uncanny
              accuracy, hit a red E-Stop. A robot shut down cold. Officials scrambled to redo the match, which cost us
              the time we needed to fix the wear our own robot had built up.
            </p>
            <p>
              Midway through the redo, the belt driving our turret snapped. Somehow, we still advanced to the FIRST World
              Championship—with a broken turret and a clock running. I took the belt out and redesigned the drive around
              solid metal gears, adapting the fits when the fabricated parts didn’t match the CAD.
            </p>
            <p>
              The gears were tougher than the belt, and they gave us finer control too. The turret stayed reliable in
              Houston, and we finished as semifinalists in the Archimedes Division.
            </p>
          </div>
          <figure>
            <img src={`${base}img/robot-1.jpg`} alt="Cyclone, the 2026 FRC 9032 robot, driving across a field covered in yellow foam balls" />
            <figcaption>Cyclone, 2026. Photo from team9032.org</figcaption>
          </figure>
        </Reveal>

        <h3 className="sub-h">Two teams, two seasons</h3>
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
              I’ve been part of FIRST since fourth grade, and the robots have gotten a little more advanced since then.
              I led drivetrain and powertrain design for FRC 435. Now I’m on the mechanical team for FRC 9032, the
              RoboWhales, whose 2026 robot, Cyclone, has swerve drive and shoots on the move.
            </p>
            <p>
              When we realized opponents’ robots were blocking our cameras, I pushed for a different camera array and
              redesigned the sensing and controls beneath it. That season, the team won the Innovation in Control Award
              twice. I also raised $1,000+ to keep the teams on the field.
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

        <Reveal className="frc-photos">
          <figure className="fp-team">
            <img src={`${base}img/team-pembroke.jpg`} alt="The RoboWhales, FRC 9032, holding the 2026 UNC Pembroke district winner banner" loading="lazy" />
            <figcaption>FRC 9032 RoboWhales, winners of the 2026 UNC Pembroke District event.</figcaption>
          </figure>
          <figure>
            <img src={`${base}img/robot-2.jpg`} alt="Cyclone cycling game pieces during a match" loading="lazy" />
          </figure>
          <figure>
            <img src={`${base}img/robot-3.jpg`} alt="The FRC 9032 robot approaching the field ramp" loading="lazy" />
          </figure>
          <p className="fp-credit">Cyclone, 2026. Photos from team9032.org.</p>
        </Reveal>

        <h3 className="sub-h">On the bench</h3>
        <Reveal className="feature">
          <figure>
            <img src={`${base}img/formaldegone.jpg`} alt="FormaldeGone prototype with its LCD showing a formaldehyde reading in PPM" loading="lazy" />
          </figure>
          <div>
            <h3>
              Carbon monoxide has a detector. <em>Why not this?</em>
            </h3>
            <p>
              Formaldehyde seeps out of furniture, cabinets and even cribs, and it’s a proven carcinogen. The detectors
              you can buy are expensive, confusing or outright fraudulent. At Duke Ignite, three of us came up with more
              than 100 ideas and narrowed them down to FormaldeGone, a small box that reads the air in real time.
            </p>
            <p>
              It pairs a Winsen MQ-138 sensor with an Arduino MKR 1010, sounds an alarm, and logs long-term trends in an
              app. We tested it on car exhaust with known concentrations and on real furniture.
            </p>
            <dl>
              <div><dt>accuracy in final testing</dt><dd>93%</dd></div>
              <div><dt>measured from furniture that gives off formaldehyde</dt><dd>0.089 ppm</dd></div>
            </dl>
            <a href="https://docs.google.com/document/d/1jqWY3bktPuFLKYpD3cBA7Ihe29UQeavL/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Read the paper ↗</a>
          </div>
        </Reveal>
        <Reveal className="feature">
          <figure>
            <img src={`${base}img/ebl-ad.jpg`} alt="Elite Build Labs advertisement: custom-built PCs, 100% bespoke" loading="lazy" />
          </figure>
          <div>
            <h3>
              More than 50 computers, <em>each for one person</em>
            </h3>
            <p>
              Elite Build Labs is my custom-PC business. I’ve taken 50+ clients from spec to benchmark, and every machine
              is built around the person who’s going to use it.
            </p>
          </div>
        </Reveal>

        <h3 className="sub-h">Also built</h3>
        <div className="builds b2">
          {BUILDS.map(([t, d, h, l], i) => (
            <Reveal key={t} delay={(i % 2) * 80} className="build">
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
          <p className="kicker">Off the clock</p>
          <h3 className="display-serif">
            I also turn <em>wood</em>, take <em>photos</em> and play <em>piano</em>.
          </h3>
          <ul>
            <li><b>Woodworking &amp; woodturning.</b></li>
            <li>
              <b>Photography.</b> See the <a href="#/photography">California gallery</a>. I run{" "}
              <a href="http://sites.google.com/view/virajshahphotography" target="_blank" rel="noopener noreferrer">Viraj Shah Photography</a>{" "}
              and shoot athletes through Nexus Sports Photography.
            </li>
            <li><b>Piano.</b> National Guild Auditions, Superior or Superior+ four years running (2021–2025), and a national feature in Guild Notes Magazine.</li>
            <li><b>Taekwondo.</b> Black belt.</li>
            <li><b>Outdoors.</b> Hiking, rafting, skiing, camping, and a coin collection for the quiet days.</li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
