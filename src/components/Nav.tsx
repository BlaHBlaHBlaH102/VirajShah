import { useEffect, useState } from "react";
import { usePageProgress, useTheme } from "../hooks";

const LINKS = [
  ["HASS", "#hass"],
  ["Research", "#research"],
  ["PhaseCore", "#phasecore"],
  ["Build", "#build"],
  ["Community", "#community"],
  ["Skills", "#resume"],
];

export default function Nav() {
  const p = usePageProgress();
  const [theme, toggle] = useTheme();
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`nav ${solid ? "solid" : ""}`}>
      <div className="nav-rule" style={{ transform: `scaleX(${p})` }} />
      <a href="#top" className="nav-mark" aria-label="Viraj Shah, back to top">
        <span>VS</span>
        <b>Viraj Shah</b>
      </a>
      <nav aria-label="Sections">
        {LINKS.map(([l, h]) => (
          <a key={h} href={h}>
            {l}
          </a>
        ))}
      </nav>
      <button className="theme-btn" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
        <i aria-hidden="true" />
        <span>{theme === "dark" ? "Light" : "Dark"}</span>
      </button>
    </header>
  );
}
