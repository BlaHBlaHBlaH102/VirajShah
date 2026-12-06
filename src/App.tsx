import FloorplanScene from "./components/FloorplanScene";
import Nav from "./components/Nav";
import About from "./sections/About";
import Research from "./sections/Research";
import Hass from "./sections/Hass";
import PhaseCore from "./sections/PhaseCore";
import Build from "./sections/Build";
import Community from "./sections/Community";
import Resume from "./sections/Resume";

export default function App() {
  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <Nav />
      <main>
        <FloorplanScene />
        <About />
        <Hass />
        <Research />
        <PhaseCore />
        <Build />
        <Community />
        <Resume />
      </main>
      <footer className="foot" id="contact">
        <div className="wrap">
          <p className="kicker">Let’s build something</p>
          <a className="foot-mail" href="mailto:shahviraj918@gmail.com">
            shahviraj918@gmail.com
          </a>
          <div className="foot-links">
            <a href="https://clickwithconfidence.org" target="_blank" rel="noopener noreferrer">clickwithconfidence.org ↗</a>
            <a href="#top">Back to the floorplan ↑</a>
          </div>
          <p className="foot-fine">
            Set in Helvetica Neue LT Pro and Minion Pro. The opening animation places the 100 real macros of the
            GSRC n100 floorplanning benchmark.
          </p>
        </div>
      </footer>
    </>
  );
}
