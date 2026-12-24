import { lazy, Suspense, useEffect, useState } from "react";
import { Reveal } from "../components/Reveal";
import type { Shot } from "../components/PhotoSphere";
import rows from "../data/gallery.json";

const base = import.meta.env.BASE_URL;

// loaded on demand so the 3D library only downloads on this tab
const PhotoSphere = lazy(() => import("../components/PhotoSphere"));

const SITE = "https://virajphotography.vercel.app";
const PLACES = ["Backyard", "The moon", "Serengeti", "Ngorongoro", "Tarangire", "Golden Gate", "California coast", "Yosemite", "San Francisco"];
const day = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" });

// id, place, width / height, title (or the date, for the rest of the archive), 1 when the files are in public/photos
type Row = [id: string, place: number, ar: number, title: string, local?: number];
type Item = Shot & { tile: string; full: string; titled: boolean };

const items = (from: number, to: number): Item[] =>
  (rows as unknown as Row[])
    .filter(([, place]) => place >= from && place <= to)
    .map(([id, place, ar, title, local]) => {
      const titled = !/^\d{4}-/.test(title);
      const own = `${id < "7000" ? "tz" : "cali"}-${id}.jpg`;
      const site = `${SITE}/photos/${id}`;
      return {
        ar,
        titled,
        cap: titled ? title : `${PLACES[place]}, ${day.format(new Date(title))}`,
        small: local ? `${base}photos/s/${own}` : `${site}-s.webp`,
        tile: local ? `${base}photos/s/${own}` : `${site}-m.webp`,
        full: local ? `${base}photos/${own}` : `${site}-l.webp`,
      };
    })
    .sort((a, b) => +b.titled - +a.titled); // stable, so each half stays in shooting order

const TRIPS = [
  { name: "Tanzania", note: "Tanzania, July 2025.", shots: items(2, 4) },
  { name: "California", note: "California, 2026. Some are edited.", shots: items(5, 8) },
  { name: "Birds and the moon", note: "Spring 2025.", shots: items(0, 1) },
];
const ALL = TRIPS.flatMap((t) => t.shots);
const SPHERE = ALL.filter((s) => s.titled);

function Gallery({ shots, onOpen }: { shots: Item[]; onOpen: (s: Item) => void }) {
  const rest = shots.filter((s) => !s.titled);
  return (
    <>
      <div className="gallery">
        {shots.filter((s) => s.titled).map((s) => (
          <figure key={s.full} className={`shot ${s.ar < 1 ? "tall" : ""}`}>
            <button onClick={() => onOpen(s)} aria-label={`Open: ${s.cap}`} style={s.ar < 1 ? undefined : { aspectRatio: String(s.ar) }}>
              <img src={s.tile} alt={s.cap} loading="lazy" decoding="async" />
            </button>
            <figcaption>{s.cap}</figcaption>
          </figure>
        ))}
      </div>
      <div className="contact">
        {rest.map((s) => (
          <button key={s.full} onClick={() => onOpen(s)} aria-label={`Open: ${s.cap}`}>
            <img src={s.small} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
    </>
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
            Photography. Most of the photos below are from two trips: a safari in Tanzania, shot on a Canon EOS Rebel T4i, and a
            drive up the California coast to Yosemite.
          </p>
          <p className="ph-links">
            <a href="https://virajphotography.vercel.app" target="_blank" rel="noopener noreferrer">
              Viraj Shah Photography ↗
            </a>
          </p>
        </Reveal>

        <button className="pbtn ghost sphere-toggle" onClick={() => setGrid((g) => !g)}>
          {grid ? "View as sphere" : `See all ${ALL.length.toLocaleString("en-US")} photos`}
        </button>
        {grid ? (
          <>
            {TRIPS.map((trip) => (
              <div key={trip.name}>
                <h3 className="sub-h">{trip.name}</h3>
                <Gallery shots={trip.shots} onOpen={(s) => setOpen(ALL.indexOf(s))} />
                <p className="gallery-note">{trip.shots.length} photos. {trip.note}</p>
              </div>
            ))}
          </>
        ) : (
          <>
            <Suspense fallback={<div className="sphere-stage" />}>
              <PhotoSphere shots={SPHERE} onOpen={(i) => setOpen(ALL.indexOf(SPHERE[i]))} onFail={() => setGrid(true)} />
            </Suspense>
            <p className="gallery-note">Tanzania, July 2025. California, 2026, mostly edited. Birds and the moon, spring 2025.</p>
          </>
        )}
      </div>

      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={ALL[open].cap} onClick={() => setOpen(null)}>
          <img key={open} className="lb-photo" src={ALL[open].full} alt={ALL[open].cap} />
          <p className="lb-cap">{ALL[open].cap}</p>
          <button className="lightbox-x" aria-label="Close">✕</button>
        </div>
      )}
    </section>
  );
}
