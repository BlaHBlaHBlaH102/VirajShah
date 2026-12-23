import { ReactNode, useEffect, useRef } from "react";
import { Reveal } from "../components/Reveal";
import { MiniFloorplan, NextBoard } from "../components/StoryArt";

const img = `${import.meta.env.BASE_URL}img/`;

type Chapter = {
  when: string;
  title: ReactNode;
  body: ReactNode[];
  lesson: string;
  link: [href: string, label: string];
  art: ReactNode;
  cap: string;
};

const CHAPTERS: Chapter[] = [
  {
    when: "2022",
    title: <>I have 2,500 <em>grandparents</em></>,
    body: [
      "I started with my grandfather. He recommended me to his friends, and soon I was giving talks at senior centers across the Triangle. For three years, I ran Click With Confidence by myself.",
      "Then I tried to turn it into a club at my high school, and I was denied. The administration worried that my plan was too ambitious. So I campaigned at lunch, sharing pictures and thank-you notes from seniors with my classmates, and the joy in them was infectious. Today there are more than 35 of us, and I have a lot of extra grandparents to look out for.",
    ],
    lesson: "Leadership is building something that works even when I’m not there.",
    link: ["#/community", "Click With Confidence"],
    art: <img src={`${img}cwc/teaching.jpg`} alt="A Click With Confidence talk for a circle of residents at a senior living community" loading="lazy" />,
    cap: "At a senior living community",
  },
  {
    when: "2025",
    title: <>The part I <em>couldn’t teach</em></>,
    body: [
      "I could teach seniors to catch the threats they can see, like odd wording or false urgency. I couldn’t teach them to see a malicious lookup happening behind the screen. They needed something that sat between the computer and the router with nothing to set up—so I taught myself Verilog and started on HASS.",
      "My simulations were flawless, so I naively expected the board to work the first time. It wouldn’t even boot. I suspected low power, so I applied more… to no avail. The culprit was a single bit. Later, the design passed every simulated test and then went completely blind on real traffic.",
    ],
    lesson: "I don’t trust a design until it has run on the real thing.",
    link: ["#/hass", "HASS, the FPGA appliance"],
    art: <img className="art-small" src={`${img}hass-board.jpg`} alt="The HASS prototype: an FPGA board wired to memory and two Ethernet modules" loading="lazy" />,
    cap: "The HASS prototype, wires and all",
  },
  {
    when: "Spring 2026",
    title: <>One <em>yellow ball</em></>,
    body: [
      "At the state robotics championship, a yellow foam ball sailed across the field and hit an emergency-stop button, shutting a robot down cold. I stood up so quickly, my head spun. “No way!” I blurted out.",
      "The officials ordered a redo, and midway through it the belt driving our turret snapped. Somehow, we still advanced to the world championship. We were racing the clock, so I redesigned the turret around solid metal gears. It held, and we finished as Archimedes Division semifinalists.",
    ],
    lesson: "What matters isn’t what goes wrong. It’s how you fix it.",
    link: ["#/robotics", "Robots and other builds"],
    art: <img src={`${img}robot-2.jpg`} alt="The team’s robot, Cyclone, on the field surrounded by yellow foam balls" loading="lazy" />,
    cap: "Cyclone, and a lot of yellow balls. Photo: team9032.org",
  },
  {
    when: "2026",
    title: <>The joke that <em>worked</em></>,
    body: [
      "As a joke, I gave a chip-floorplanning algorithm a “wildcard move” and let it search wherever it liked. To my amazement, it outperformed the earlier versions.",
      "With Dr. Fin Amin and Dr. Paul Franzon, I put that instinct to a proper test: three classical algorithms, eight benchmarks and thousands of runs. Learning cut area by as much as 36.2% in the best single run, and it helped most when the budget was small. Give the classical search enough time and the lead disappears.",
    ],
    lesson: "No tool helps everywhere, AI included. Knowing when to use one is the skill.",
    link: ["#/research", "The floorplanning paper"],
    art: <MiniFloorplan />,
    cap: "GSRC n200, one of the benchmarks",
  },
  {
    when: "Next",
    title: <>When the canvas <em>gets smaller</em></>,
    body: [
      "I like to call computer chips the world’s most expensive paintings, made with brushes nanometers wide. HASS isn’t a finished painting yet. It runs on a developer board and tops out at 100 Mbit/s, so I’ve drawn the schematic for a custom gigabit board and moved on to the layout.",
      "After that, I want volunteers over 60 to look at its warnings and tell me what they think just happened. If they can’t, I have more work to do.",
    ],
    lesson: "It has to work in a senior’s home, not just on my desk.",
    link: ["#/hass", "What’s next for HASS"],
    art: <NextBoard />,
    cap: "What the next board needs. A sketch, not the layout",
  },
];

type Row = [title: string, desc: string, meta: string, years: string, href: string];
const INDEX: Row[] = [
  ["Click With Confidence", "The nonprofit where it started: 50+ talks, a Chrome extension and a daily scam-spotting game", "Founder · 501(a)", "2022–", "#/community"],
  ["HASS", "A plug-in FPGA device that blocks malicious domains for adults 60+, measured on a real network", "FPGA · Verilog · Firmware", "2025–26", "#/hass"],
  ["Robotics & builds", "A turret that survived the world championship, a formaldehyde detector, custom PCs and more", "FRC · CAD · Sensors", "2021–26", "#/robotics"],
  ["AI-assisted floorplanning", "Where does machine learning actually help a chip-design algorithm, and where does it hurt?", "First author · Submitted to ISQED", "2025–26", "#/research"],
  ["PhaseCore", "A water-free cooling concept for stacked AI chips, with a thermal model you can play with", "Team of four · BP AFS", "2026", "#/phasecore"],
  ["Photography", "Lions, fog and granite, on a sphere you can spin", "Tanzania · California", "2025–26", "#/photography"],
  ["Skills & background", "Tools, courses and awards, all in one place", "Resume", "", "#/background"],
];

/** The chapters hang off one circuit trace that fills with colour as you read. */
function Story() {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const run = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const y = Math.min(r.height, Math.max(0, window.innerHeight * 0.6 - r.top));
      el.style.setProperty("--fill", String(r.height ? y / r.height : 0));
      for (const li of Array.from(el.children) as HTMLElement[]) li.classList.toggle("lit", li.offsetTop + 20 <= y);
    };
    const on = () => (raf ||= requestAnimationFrame(run));
    run();
    window.addEventListener("scroll", on, { passive: true });
    const ro = new ResizeObserver(on);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", on);
    };
  }, []);
  return (
    <ol className="story" ref={ref}>
      {CHAPTERS.map((c, i) => (
        <li key={c.when} className="chap">
          <Reveal className="chap-copy">
            <p className="chap-when">{c.when}</p>
            <h3>{c.title}</h3>
            {c.body.map((p, k) => (
              <p key={k} className="chap-p">{p}</p>
            ))}
            <p className="chap-lesson">{c.lesson}</p>
            <a className="chap-link" href={c.link[0]}>
              {c.link[1]} <span aria-hidden="true">→</span>
            </a>
          </Reveal>
          <Reveal delay={120} className={`chap-art ${i > 2 ? "drawn" : ""}`}>
            <figure>
              {c.art}
              <figcaption>{c.cap}</figcaption>
            </figure>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export default function About() {
  return (
    <section className="sec" id="story">
      <div className="wrap">
        <Reveal className="story-open">
          <p className="kicker">My story so far</p>
          <h2 className="display-serif">
            It started with <em>one click</em>.
          </h2>
          <p className="lede">
            In 2022, my grandfather was so excited to show off the accounting business he had just started. Then an
            email arrived from a scammer posing as a QuickBooks representative. He clicked the link and watched his
            bank account drain. The next morning, he had to file for bankruptcy.
          </p>
          <p className="lede">
            <b>I couldn’t undo that click, so I started working on the next one.</b>
          </p>
        </Reveal>

        <Story />

        <Reveal className="story-close">
          <p>My grandfather clicked once, and it cost him his business. I want the next click to go nowhere.</p>
        </Reveal>

        <Reveal>
          <h2 className="sub-h" id="work">The work</h2>
          <ol className="index" aria-label="Projects in this portfolio">
            {INDEX.map(([t, d, m, y, h], i) => (
              <li key={t}>
                <a href={h}>
                  <span className="ix-n">0{i + 1}</span>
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
