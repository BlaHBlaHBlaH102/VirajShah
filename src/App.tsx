import FloorplanScene from "./components/FloorplanScene";
import Nav from "./components/Nav";
import { useTab } from "./hooks";
import About from "./sections/About";
import Research from "./sections/Research";
import Hass from "./sections/Hass";
import PhaseCore from "./sections/PhaseCore";
import Build from "./sections/Build";
import Community from "./sections/Community";
import Resume from "./sections/Resume";
import Photography from "./sections/Photography";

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
      </main>
      <footer className="foot" id="contact">
        <div className="wrap">
          <p className="kicker">Let’s build something</p>
          <a className="foot-mail" href="mailto:shahviraj918@gmail.com">
            shahviraj918@gmail.com
          </a>
          <div className="foot-links">
            <a href="https://clickwithconfidence.org" target="_blank" rel="noopener noreferrer">clickwithconfidence.org ↗</a>
            <a href="#/home">Home ↑</a>
          </div>
          <p className="foot-fine">
            Set in Helvetica Neue LT Pro and Minion Pro. The opening animation places the 100 real blocks of the GSRC
            n100 floorplanning benchmark.
          </p>
        </div>
      </footer>
    </>
  );
}
