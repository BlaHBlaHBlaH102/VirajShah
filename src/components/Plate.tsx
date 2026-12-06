import { useEffect, useState } from "react";

export type Fig = {
  id: string;
  tab: string;
  src: string;
  title: string;
  caption: string;
  source: string;
};

const base = import.meta.env.BASE_URL;

/** A figure shown on a paper-coloured plate, with a click-to-zoom lightbox. */
export function Plate({ fig, wide = false }: { fig: Fig; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <figure className={`plate ${wide ? "plate-wide" : ""}`}>
      <button className="plate-img" onClick={() => setOpen(true)} aria-label={`Enlarge: ${fig.title}`}>
        <img src={`${base}figures/${fig.src}`} alt={fig.title} loading="lazy" />
        <span className="plate-zoom">Enlarge ⤢</span>
      </button>
      <figcaption>
        <b>{fig.title}</b> {fig.caption}
        <span className="plate-src">{fig.source}</span>
      </figcaption>
      {open && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={fig.title} onClick={() => setOpen(false)}>
          <img src={`${base}figures/${fig.src}`} alt={fig.title} />
          <button className="lightbox-x" aria-label="Close">
            ✕
          </button>
        </div>
      )}
    </figure>
  );
}

/** Segmented tabs that swap the plate shown. */
export function FigureTabs({ figs, wide = false }: { figs: Fig[]; wide?: boolean }) {
  const [i, setI] = useState(0);
  return (
    <div className="ftabs">
      <div className="ftabs-bar" role="tablist">
        {figs.map((f, k) => (
          <button key={f.id} role="tab" aria-selected={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)}>
            {f.tab}
          </button>
        ))}
      </div>
      <Plate key={figs[i].id} fig={figs[i]} wide={wide} />
    </div>
  );
}
