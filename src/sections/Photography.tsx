import { useEffect, useState } from "react";
import { Reveal } from "../components/Reveal";

const base = import.meta.env.BASE_URL;

const SHOTS: [string, string, number][] = [
  ["7866", "Golden Gate Bridge, in the fog", 3 / 2],
  ["8070", "Bixby Bridge, Big Sur", 3 / 2],
  ["8475", "Half Dome, Yosemite", 3 / 2],
  ["8650", "Giant sequoias", 2 / 3],
  ["8266", "Natural Bridges, Santa Cruz", 3 / 2],
  ["8553", "Half Dome from above", 3 / 2],
  ["7914", "Fog on the south tower", 3 / 2],
  ["8148", "Central coast, ice plant in bloom", 3 / 2],
  ["8402", "Yosemite Valley", 3 / 2],
  ["8157", "Two birds, one gray sky", 3 / 2],
  ["8797", "Golden Gate, sun on the tower", 3 / 2],
  ["8346", "Yosemite granite and a waterfall", 3 / 2],
  ["8756", "Transamerica Pyramid, San Francisco", 3 / 2],
  ["8036", "Cliffs and surf, Big Sur coast", 3 / 2],
];

export default function Photography() {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % SHOTS.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i + SHOTS.length - 1) % SHOTS.length));
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <section className="sec" id="photography">
      <div className="wrap">
        <Reveal>
          <p className="kicker">Photography</p>
          <h2 className="display-xl">
            Eyes on a <em>lens</em>
          </h2>
          <p className="lede">
            Engineering teaches you to measure things; a camera teaches you to notice them. I run Viraj Shah
            Photography, and Nexus Sports Photography covers athletes. These are edited frames from a 2026 trip
            through California—fog on the Golden Gate, the Big Sur coast, Yosemite, and a few sequoias that made
            the camera feel small.
          </p>
          <p className="ph-links">
            <a href="http://sites.google.com/view/virajshahphotography" target="_blank" rel="noopener noreferrer">
              Viraj Shah Photography ↗
            </a>
          </p>
        </Reveal>

        <div className="gallery">
          {SHOTS.map(([id, cap, ar], i) => (
            <figure key={id} className="shot" style={{ aspectRatio: String(ar) }}>
              <button onClick={() => setOpen(i)} aria-label={`Open: ${cap}`}>
                <img src={`${base}photos/cali-${id}.jpg`} alt={cap} loading="lazy" decoding="async" />
              </button>
              <figcaption>{cap}</figcaption>
            </figure>
          ))}
        </div>
        <p className="gallery-note">California, 2026. Edited.</p>
      </div>

      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={SHOTS[open][1]} onClick={() => setOpen(null)}>
          <img className="lb-photo" src={`${base}photos/cali-${SHOTS[open][0]}.jpg`} alt={SHOTS[open][1]} />
          <p className="lb-cap">{SHOTS[open][1]}</p>
          <button className="lightbox-x" aria-label="Close">✕</button>
        </div>
      )}
    </section>
  );
}
