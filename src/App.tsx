import FloorplanScene from "./components/FloorplanScene";
import Nav from "./components/Nav";
import { TabId, useTab } from "./hooks";
import About from "./sections/About";
import Research from "./sections/Research";
import Hass from "./sections/Hass";
import PhaseCore from "./sections/PhaseCore";
import Build from "./sections/Build";
import Community from "./sections/Community";
import Resume from "./sections/Resume";
import Photography from "./sections/Photography";

/** The last thing on each project page: a way on to the next chapter. */
const NEXT: Partial<Record<TabId, [TabId, string, string]>> = {
  community: ["hass", "HASS", "I could teach seniors to spot a scam. I couldn’t teach them to see a bad lookup."],
  hass: ["robotics", "Robots & builds", "One yellow ball, one snapped belt, and a turret made of solid metal."],
  robotics: ["research", "Floorplanning research", "It started as a joke, and then the joke outperformed everything before it."],
  research: ["phasecore", "PhaseCore", "Packing a chip tightly is one problem. Keeping it cool is another."],
  phasecore: ["photography", "Photography", "Time to look up from the bench."],
  photography: ["background", "Skills & background", "The tools, courses and awards behind the work."],
  background: ["home", "The story", "Back to the one click that started it."],
};

function NextUp({ tab }: { tab: TabId }) {
  const n = NEXT[tab];
  if (!n) return null;
  return (
    <aside className="next-up" aria-label="Next">
      <a className="wrap" href={`#/${n[0]}`}>
        <span className="kicker">Next</span>
        <b>
          {n[1]} <i aria-hidden="true">→</i>
        </b>
        <em>{n[2]}</em>
      </a>
    </aside>
  );
}

export default function App() {
  const tab = useTab();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav tab={tab} />
      <main id="main" key={tab} className="page">
        {tab === "home" && (
          <>
            <FloorplanScene />
            <About />
          </>
        )}
        {tab === "hass" && <Hass />}
        {tab === "research" && <Research />}
        {tab === "phasecore" && <PhaseCore />}
        {tab === "robotics" && <Build />}
        {tab === "photography" && <Photography />}
        {tab === "community" && <Community />}
        {tab === "background" && <Resume />}
        <NextUp tab={tab} />
      </main>
      <footer className="foot" id="contact">
        <div className="wrap">
          <p className="kicker">Get in touch</p>
          <a className="foot-mail" href="mailto:shahviraj918@gmail.com">
            shahviraj918@gmail.com
          </a>
          <div className="foot-links">
            <a href="https://clickwithconfidence.org" target="_blank" rel="noopener noreferrer">clickwithconfidence.org ↗</a>
            <a href="https://www.linkedin.com/in/viraj-shah-49961a318/" target="_blank" rel="me noopener noreferrer">LinkedIn ↗</a>
            <a href="#/home">Back to the story ↑</a>
          </div>
          <p className="foot-fine">
            Set in Helvetica Neue LT Pro and Minion Pro. The opening animation places the 200 real blocks of the GSRC
            n200 floorplanning benchmark.
          </p>
        </div>
      </footer>
    </>
  );
}
