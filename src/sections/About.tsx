import { Reveal } from "../components/Reveal";

const INDEX = [
  ["01", "HASS", "An FPGA appliance that blocks malicious domains for adults 60+, built and measured end to end", "FPGA · Verilog · Regeneron ISEF", "2025–26", "#hass"],
  ["02", "AI-assisted floorplanning", "A controlled study of where learning helps classical chip-floorplanning algorithms", "Research · EDA · ISQED", "2025–26", "#research"],
  ["03", "PhaseCore", "A closed-loop, water-free cooling design for 3D-IC AI compute, with an economic model and a prototype", "3D-IC · BP AFS Global STEM Innovators", "2026", "#phasecore"],
  ["04", "FRC robotics", "Chassis, drivetrain and power systems for competition robots on two teams", "Mechanical lead (435) · member (9032)", "2023–26", "#build"],
  ["05", "FormaldeGone & more", "Formaldehyde detector, malaria microscope, Chrome extension, custom PCs, woodturning", "Sensors · Arduino · AI", "2022–26", "#build"],
  ["06", "Click With Confidence", "The nonprofit that gave HASS its user: 2,500+ seniors taught to spot fraud", "Founder · 501(a)", "2022–", "#community"],
];

export default function About() {
  return (
    <section className="sec" id="about">
      <div className="wrap">
        <div className="about-grid">
          <Reveal className="about-photo">
            <img src={`${import.meta.env.BASE_URL}headshot.JPG`} alt="Viraj Shah" />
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
                I build across the whole stack: the algorithms that decide where a chip’s blocks go, the FPGA
                that sits between an older adult and a scam, the drivetrain of a robot that has to survive a
                regional, and the nonprofit that teaches seniors to spot fraud.
              </p>
              <p className="lede lede-2">
                Each project below shows the problem, what I built, how it broke, and what I measured.
              </p>
            </Reveal>
          </div>
        </div>

        <Reveal>
          <ol className="index" aria-label="Projects in this portfolio">
            {INDEX.map(([n, t, d, m, y, h]) => (
              <li key={n}>
                <a href={h}>
                  <span className="ix-n">{n}</span>
                  <span className="ix-t">{t}</span>
                  <span className="ix-d">{d}</span>
                  <span className="ix-m">
                    {m}
                    <i>{y}</i>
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
