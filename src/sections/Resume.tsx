import { Reveal } from "../components/Reveal";

const SKILLS: [string, string][] = [
  ["Hardware & chips", "Verilog · SystemVerilog · FPGA design (Vivado, Vitis, MicroBlaze) · VLSI · EDA · circuit design · soldering & bring-up"],
  ["Mechanical", "Robotics CAD & prototyping · chassis & drivetrain design · 3D printing · woodworking & woodturning"],
  ["Software & ML", "Python · C++ · Java · JavaScript · HTML/CSS · TeX · deep & reinforcement learning · neural networks"],
  ["Communication", "Public speaking · STEM instruction · marketing & media · Adobe Illustrator & Photoshop · project management"],
];

const CONTEXT: [string, string][] = [
  ["Green Level High School, Class of 2028", "Cary, NC. Unweighted GPA 4.0, weighted 4.737. Rank 6 of 631. Nine AP courses taken or in progress, every exam score a 5 so far. 2026 AP Scholar with Distinction."],
  ["Tests", "SAT 1530 (750 EBRW, 790 Math) · PSAT 1520 · AP Calculus BC, Precalculus, World History, US Government, CS Principles: all 5s"],
  ["Programs", "MIT BWSI Basics of ASICs (2025, 2026) · BP AFS Global STEM Innovators at the University of Illinois Chicago (2026) · Duke Ignite · Science Olympiad (regional and state placings) · Speech & Debate · AoPS Pathway Scholar (~$9,000 merit scholarship)"],
  ["Certifications", "PCAP Python · PCEP Python · Adobe Illustrator Professional · Adobe Photoshop Professional · Microsoft Excel Associate & Expert · Taekwondo black belt"],
  ["Other recognition", "2022 3M Young Scientist Challenge, NC State Merit Award · 2025 Cary Diwali essay, 1st of 1,000 entrants · Enhancing School Communities researcher, presented to 300+ educators at the 2025 YMC Symposium"],
  ["Work", "The Loading Dock (intern: built a 1,300+ client roster, ran a fundraising gala) · Jain Study Center of NC (website and outreach, 6,000+ impressions) · Youth Legislative Assembly"],
];

export default function Resume() {
  return (
    <section className="sec" id="resume">
      <div className="wrap">
        <Reveal>
          <p className="kicker">Context</p>
          <h2 className="display-xl">
            Skills &amp; <em>background</em>
          </h2>
        </Reveal>
        <div className="resume-grid">
          <Reveal>
            <h3 className="sub-h">What I work with</h3>
            <dl className="skills">
              {SKILLS.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={100}>
            <h3 className="sub-h">Background</h3>
            <dl className="skills ctx">
              {CONTEXT.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
