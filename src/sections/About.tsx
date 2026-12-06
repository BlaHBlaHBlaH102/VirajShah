import { Reveal } from "../components/Reveal";

const INDEX = [
  ["01", "HASS", "An FPGA between a computer and its router that blocks malicious domains for adults 60+, measured on a real network", "FPGA · Verilog · Regeneron ISEF", "2025–26", "#/hass"],
  ["02", "AI-assisted floorplanning", "A controlled study of where learning helps classical chip-floorplanning algorithms", "Research · EDA · ISQED", "2025–26", "#/research"],
  ["03", "PhaseCore", "A closed-loop, water-free cooling design for 3D-IC AI compute, with an economic model and a prototype", "3D-IC · BP AFS Global STEM Innovators", "2026", "#/phasecore"],
  ["04", "Robotics & builds", "Drivetrain lead on FRC 435, mechanical team on FRC 9032, plus a formaldehyde detector, a malaria microscope and custom PCs", "FRC · CAD · Sensors · Duke Ignite", "2021–26", "#/robotics"],
  ["05", "Photography", "A Tanzania safari and a California coast-to-Yosemite run, plus athlete photography", "Canon EOS Rebel T4i · Nexus Sports Photography", "2025–26", "#/photography"],
  ["06", "Click With Confidence", "The nonprofit behind HASS: 2,500+ seniors taught to spot a scam", "Founder · 501(a)", "2022–", "#/community"],
  ["07", "Skills & background", "Tools, courses, awards, leadership", "Resume", "", "#/background"],
];

export default function About() {
  return (
    <section className="sec" id="about">
      <div className="wrap">
        <div className="about-grid">
          <Reveal className="about-photo">
            <img src={`${import.meta.env.BASE_URL}img/viraj-bw.jpg`} alt="Viraj Shah" loading="lazy" />
            <span className="about-photo-cap">Viraj Shah · Cary, NC</span>
          </Reveal>
          <div className="about-copy">
            <Reveal>
              <p className="kicker">Maker portfolio</p>
              <h2 className="display-serif">
                I like problems where the <em>physics is real</em> and the <em>user is a person</em>.
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <p className="lede">
                My FPGA passed every simulated test and saw nothing on the real network. The parser was dropping
                the first byte of every frame—four detection engines, all blind, all green in simulation. That’s
                most of what I build: things that look perfect on paper until they meet a real router, a real
                deadline, or a real person over 60 who just wants to check their email.
              </p>
              <p className="lede">
                So I build them, break them, and write down what I measured. What follows is the proof: an FPGA
                firewall, a chip-floorplanning study, a water-free cooling design, robots on two teams, and a
                nonprofit that has taught 2,500+ seniors to spot a scam.
              </p>
            </Reveal>
          </div>
        </div>

        <Reveal>
          <h2 className="sub-h" id="work">The work</h2>
          <ol className="index" aria-label="Projects in this portfolio">
            {INDEX.map(([n, t, d, m, y, h]) => (
              <li key={n}>
                <a href={h}>
                  <span className="ix-n">{n}</span>
                  <span className="ix-t">{t}</span>
                  <span className="ix-d">{d}</span>
                  <span className="ix-m">
                    {m}
                    {y && <i>{y}</i>}
                  </span>
                  <span className="ix-a" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
