import { useEffect, useRef, useState } from "react";
import { TABS, TabId, useTheme } from "../hooks";

export default function Nav({ tab }: { tab: TabId }) {
  const [theme, toggle] = useTheme();
  const [solid, setSolid] = useState(false);
  const strip = useRef<HTMLElement>(null);
  useEffect(() => {
    // keep the active tab centered in the swipeable strip on phones (re-run once fonts settle the widths)
    const run = () => {
      const box = strip.current;
      const el = box?.querySelector<HTMLElement>("a.on");
      if (!el || !box) return;
      const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
      box.scrollTo({ left: box.scrollLeft + a.left - b.left - (b.width - a.width) / 2, behavior: "smooth" });
    };
    run();
    document.fonts?.ready.then(run);
  }, [tab]);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`nav ${solid ? "solid" : ""}`}>
      <a href="#/home" className="nav-mark" aria-label="Viraj Shah, home">
        <span>VS</span>
        <b>Viraj Shah</b>
      </a>
      <nav aria-label="Sections" ref={strip}>
        {TABS.map(([id, label]) => (
          <a key={id} href={`#/${id}`} className={tab === id ? "on" : ""} aria-current={tab === id ? "page" : undefined}>
            {label}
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
