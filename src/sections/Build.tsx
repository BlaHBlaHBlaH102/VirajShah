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

const BUILDS: [string, string, string, string][] = [
  [
    "FormaldeGone",
    "A low-cost, real-time detector for formaldehyde (HCHO), a volatile organic compound and carcinogen, in homes. Single-analyte sensing around a Winsen MQ-138 and an Arduino MKR 1010. Award-winning at Duke Day 2026.",
    "https://docs.google.com/document/d/1jqWY3bktPuFLKYpD3cBA7Ihe29UQeavL/edit?usp=sharing",
    "Read the paper",
  ],
  [
    "Duke Ignite prototypes",
    "Working “Water” and “Light” prototypes, presented at Duke Day 2023 and 2024. The Water prototype won Best Prototype from Duke’s Pratt School of Bioengineering, and a low-cost field microscope uses AI to spot malarial strains in blood.",
    "",
    "",
  ],
  [
    "Click With Confidence extension",
    "A zero-cost Chrome extension that scans an email for fraud and hands back a 0–100 risk score, tuned for seniors and live on the Chrome Web Store.",
    "https://chromewebstore.google.com/detail/click-with-confidence/oclpjnggcfcebbkmnifhocnaallljhpa",
    "Chrome Web Store",
  ],
  [
    "Congressional App Challenge",
    "2nd place, NC 4th District (2024). D.I.N.G. is a donation platform that cuts waste and connects a community; HurriHelp coordinates disaster relief with AI.",
    "",
    "",
  ],
  [
    "Elite Build Labs",
    "A custom-PC business I founded: 50+ clients, spec to benchmark. Its sibling, Nexus Sports Photography, shoots athletes.",
    "ebl-ad",
    "See the ad",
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
              Most of my robotics happens before a match: CAD, a drivetrain that has to survive a regional, a power
              system that can’t brown out mid-game. I led drivetrain and powertrain design for FRC 435, and I’m on the
              mechanical team for FRC 9032, the RoboWhales, whose 2026 robot, Cyclone, has swerve drive and shoots on
              the move. I also raised $1,000+ to keep the teams on the field.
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
            <img src={`${base}img/robot-1.jpg`} alt="Cyclone, the 2026 FRC 9032 robot, driving on the field among game pieces" loading="lazy" />
          </figure>
          <figure>
            <img src={`${base}img/robot-2.jpg`} alt="Cyclone cycling game pieces during a match" loading="lazy" />
          </figure>
          <figure>
            <img src={`${base}img/robot-3.jpg`} alt="The FRC 9032 robot approaching the field ramp" loading="lazy" />
          </figure>
          <p className="fp-credit">Cyclone, 2026. Photos from team9032.org.</p>
        </Reveal>

        <div className="builds">
          {BUILDS.map(([t, d, h, l], i) => (
            <Reveal key={t} delay={(i % 3) * 80} className="build">
              <span className="build-n">{String(i + 1).padStart(2, "0")}</span>
              <h4>{t}</h4>
              <p>{d}</p>
              {t === "FormaldeGone" && (
                <img className="build-img" src={`${base}img/formaldegone.jpg`} alt="FormaldeGone prototype with its LCD showing a formaldehyde reading in PPM" loading="lazy" />
              )}
              {h === "ebl-ad" ? (
                <img className="build-img" src={`${base}img/ebl-ad.jpg`} alt="Elite Build Labs advertisement: custom-built PCs, 100% bespoke" loading="lazy" />
              ) : (
                h && (
                  <a href={h} target="_blank" rel="noopener noreferrer">
                    {l} ↗
                  </a>
                )
              )}
            </Reveal>
          ))}
        </div>

        <Reveal className="offclock">
          <p className="kicker">Off the clock</p>
          <h3 className="display-serif">
            Hands in <em>wood</em>, eyes on a <em>lens</em>, fingers on a <em>keyboard</em>.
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
