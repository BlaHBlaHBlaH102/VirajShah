import { Reveal } from "../components/Reveal";

const INDEX = [
  ["01", "HASS", "An FPGA between a computer and its router that blocks malicious domains for adults 60+, measured on a real network", "FPGA · Verilog · NCISC / NCSMT", "2025–26", "#/hass"],
  ["02", "AI-assisted floorplanning", "A study of where machine learning helps classical chip-floorplanning algorithms", "Research · EDA · ISQED", "2025–26", "#/research"],
  ["03", "PhaseCore", "A proposed closed-loop, water-free cooling architecture for 3D-IC AI compute, with an economic model and a physical proof-of-concept", "3D-IC · BP AFS Global STEM Innovators", "2026", "#/phasecore"],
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
                I like building <em>hardware</em> that <em>people</em> actually use.
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <p className="lede">
                My FPGA passed every simulated test, then saw nothing on the real network. The parser was dropping the first byte of every frame, so all four detection engines were blind while the simulation said they were fine. I’ve learned not to trust a design until it has run on a real router, in front of the person who’s going to use it.
              </p>
              <p className="lede">
                Below are an FPGA firewall, a study on chip floorplanning, a water-free cooling design, my work on two robotics teams, and the nonprofit where we’ve taught 2,500+ seniors to spot scams.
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
