import { lazy, Suspense, useEffect, useState } from "react";
import { Reveal } from "../components/Reveal";
import type { Shot } from "../components/PhotoSphere";

const base = import.meta.env.BASE_URL;

// loaded on demand so the 3D library only downloads on this tab
const PhotoSphere = lazy(() => import("../components/PhotoSphere"));

const TANZANIA: Shot[] = [
  { src: "tz-5173", cap: "Lioness, on the move", ar: 3 / 2 },
  { src: "tz-5349", cap: "Lion at rest", ar: 3 / 2 },
  { src: "tz-5290", cap: "Cheetah", ar: 3 / 2 },
  { src: "tz-4793", cap: "Zebra", ar: 3 / 2 },
  { src: "tz-5047", cap: "Giraffe", ar: 3 / 2 },
  { src: "tz-5232", cap: "Elephant on the road", ar: 2 / 3 },
  { src: "tz-5542", cap: "Flamingos under a crater wall", ar: 3 / 2 },
  { src: "tz-5111", cap: "Impala", ar: 3 / 2 },
  { src: "tz-5051", cap: "Shrike on a branch", ar: 3 / 2 },
  { src: "tz-4778", cap: "Ostrich in the grass", ar: 3 / 2 },
];

const CALIFORNIA: Shot[] = [
  { src: "cali-7866", cap: "Golden Gate Bridge, in the fog", ar: 3 / 2 },
  { src: "cali-8070", cap: "Bixby Bridge, Big Sur", ar: 3 / 2 },
  { src: "cali-8475", cap: "Half Dome, Yosemite", ar: 3 / 2 },
  { src: "cali-8650", cap: "Giant sequoias", ar: 2 / 3 },
  { src: "cali-8266", cap: "Natural Bridges, Santa Cruz", ar: 3 / 2 },
  { src: "cali-8553", cap: "Half Dome from above", ar: 3 / 2 },
  { src: "cali-7914", cap: "Fog on the south tower", ar: 3 / 2 },
  { src: "cali-8148", cap: "Central coast, ice plant in bloom", ar: 3 / 2 },
  { src: "cali-8402", cap: "Yosemite Valley", ar: 3 / 2 },
  { src: "cali-8157", cap: "Two birds, one gray sky", ar: 3 / 2 },
  { src: "cali-8797", cap: "Golden Gate, sun on the tower", ar: 3 / 2 },
  { src: "cali-8346", cap: "Yosemite granite and a waterfall", ar: 3 / 2 },
  { src: "cali-8756", cap: "Transamerica Pyramid, San Francisco", ar: 3 / 2 },
  { src: "cali-8036", cap: "Cliffs and surf, Big Sur coast", ar: 3 / 2 },
];

const ALL = [...TANZANIA, ...CALIFORNIA];

function Gallery({ shots, offset, onOpen }: { shots: Shot[]; offset: number; onOpen: (i: number) => void }) {
  return (
    <div className="gallery">
      {shots.map((s, i) => (
        <figure key={s.src} className={`shot ${s.ar < 1 ? "tall" : ""}`}>
          <button onClick={() => onOpen(offset + i)} aria-label={`Open: ${s.cap}`} style={s.ar < 1 ? undefined : { aspectRatio: String(s.ar) }}>
            <img src={`${base}photos/${s.src}.jpg`} alt={s.cap} loading="lazy" decoding="async" />
          </button>
          <figcaption>{s.cap}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function Photography() {
  const [open, setOpen] = useState<number | null>(null);
  const [grid, setGrid] = useState(false);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % ALL.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i + ALL.length - 1) % ALL.length));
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
            Through the <em>lens</em>
          </h2>
          <p className="lede">
            I stare at glass way more than I’d like to admit. It goes back to a telescope my dad gave me, and these days
            it’s mostly the front of a camera. I run Viraj Shah Photography, and I shoot athletes through Nexus Sports
            Photography. The photos below are from two trips: a safari in Tanzania, shot on a Canon EOS Rebel T4i, and a
            drive up the California coast to Yosemite.
          </p>
          <p className="ph-links">
            <a href="http://sites.google.com/view/virajshahphotography" target="_blank" rel="noopener noreferrer">
              Viraj Shah Photography ↗
            </a>
          </p>
        </Reveal>

        <button className="pbtn ghost sphere-toggle" onClick={() => setGrid((g) => !g)}>
          {grid ? "View as sphere" : "View as grid"}
        </button>
        {grid ? (
          <>
            <h3 className="sub-h">Tanzania</h3>
            <Gallery shots={TANZANIA} offset={0} onOpen={setOpen} />
            <p className="gallery-note">Tanzania, July 2025.</p>

            <h3 className="sub-h">California</h3>
            <Gallery shots={CALIFORNIA} offset={TANZANIA.length} onOpen={setOpen} />
            <p className="gallery-note">California, 2026. Edited.</p>
          </>
        ) : (
          <>
            <Suspense fallback={<div className="sphere-stage" />}>
              <PhotoSphere shots={ALL} onOpen={setOpen} onFail={() => setGrid(true)} />
            </Suspense>
            <p className="gallery-note">Tanzania, July 2025. California, 2026, edited.</p>
          </>
        )}
      </div>

      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={ALL[open].cap} onClick={() => setOpen(null)}>
          <img className="lb-photo" src={`${base}photos/${ALL[open].src}.jpg`} alt={ALL[open].cap} />
          <p className="lb-cap">{ALL[open].cap}</p>
          <button className="lightbox-x" aria-label="Close">✕</button>
        </div>
      )}
    </section>
  );
}
