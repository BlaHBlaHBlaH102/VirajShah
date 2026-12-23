import { useEffect, useRef, useState } from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True once the element has entered the viewport (stays true). */
export function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

/** Animates 0 -> value when `run` flips true. */
export function useCountUp(value: number, run: boolean, ms = 1600, decimals = 0) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (prefersReducedMotion()) {
      setV(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - t, 4);
      setV(value * e);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value, ms]);
  return decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString("en-US");
}

/** Page scroll progress 0..1 (for the top rule). */
export function usePageProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setP(h > 0 ? window.scrollY / h : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return p;
}

export type Theme = "dark" | "light";

/** Light/dark theme, persisted, defaulting to the OS preference. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document === "undefined" ? "dark" : ((document.documentElement.dataset.theme as Theme) || "dark")
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* private mode */
    }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === "dark" ? "light" : "dark"))] as const;
}

export const TABS = [
  ["home", "Story"],
  ["community", "Community"],
  ["hass", "HASS"],
  ["robotics", "Builds"],
  ["research", "Research"],
  ["phasecore", "PhaseCore"],
  ["photography", "Photography"],
  ["background", "Background"],
] as const;
export type TabId = (typeof TABS)[number][0];

const parse = (): TabId => {
  const h = window.location.hash.replace(/^#\/?/, "");
  return (TABS.find(([id]) => id === h)?.[0] ?? "home") as TabId;
};

/** Hash-routed sub-tabs: #/hass, #/research ... Scrolls to top on change. */
export function useTab() {
  const [tab, setTab] = useState<TabId>(() => parse());
  useEffect(() => {
    const on = () => {
      setTab(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => {
    const label = TABS.find(([id]) => id === tab)![1];
    document.title = tab === "home" ? "Viraj Shah | Maker Portfolio" : `${label} | Viraj Shah`;
  }, [tab]);
  return tab;
}
