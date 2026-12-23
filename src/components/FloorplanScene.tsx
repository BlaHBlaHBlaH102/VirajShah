import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks";
import { createDie } from "./dieBlocks";

type Block = { w: number; h: number; x: number; y: number };
type Floorplan = {
  name: string;
  W: number;
  H: number;
  utilization: number;
  blocks: Block[];
  nets: number[][];
};

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Piece = {
  w: number;
  h: number;
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  rot0: number;
  depth: number;
  phase: number;
  delay: number;
  id: number;
  cx: number;
  cy: number;
  t: number;
};

export default function FloorplanScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blocksRef = useRef<HTMLCanvasElement>(null);
  const [fp, setFp] = useState<Floorplan | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/floorplan.json`)
      .then((r) => r.json())
      .then(setFp)
      .catch(() => setFp(null));
  }, []);

  useEffect(() => {
    if (!fp) return;
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: true })!;
    const reduced = prefersReducedMotion();
    const rnd = mulberry32(1337);
    const n = fp.blocks.length;

    // The bottom of the chip lands first, so the floorplan stacks upward.
    const order = fp.blocks
      .map((b, i) => ({ i, y: b.y + b.h / 2 }))
      .sort((a, b) => b.y - a.y)
      .map((o) => o.i);
    const rank = new Array<number>(n);
    order.forEach((idx, r) => (rank[idx] = r));

    const pieces: Piece[] = fp.blocks.map((b, i) => ({
      w: b.w,
      h: b.h,
      tx: b.x + b.w / 2,
      ty: b.y + b.h / 2,
      sx: lerp(-0.04, 1.04, rnd()),
      sy: lerp(-0.04, 1.04, rnd()),
      rot0: (rnd() - 0.5) * Math.PI * 1.7,
      depth: lerp(0.55, 1.55, rnd()),
      phase: rnd() * Math.PI * 2,
      delay: 0.1 + 0.46 * (rank[i] / (n - 1)) + (rnd() - 0.5) * 0.05,
      id: (rnd(), i), // the extra draw keeps the seeded scatter the same as before
      cx: 0,
      cy: 0,
      t: 0,
    }));
    const drawOrder = pieces.slice().sort((a, b) => a.depth - b.depth);
    const DUR = 0.2;
    const sumArea = pieces.reduce((s, p) => s + p.w * p.h, 0);

    let dirty = true;
    let light = false;
    const applyTheme = () => {
      light = document.documentElement.dataset.theme === "light";
    };
    applyTheme();
    const mo = new MutationObserver(() => {
      applyTheme();
      dirty = true;
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let vw = 0,
      vh = 0,
      dpr = 1,
      unit = 1,
      ox = 0,
      oy = 0;
    const layout = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      vw = canvas.clientWidth;
      vh = canvas.clientHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      if (vw >= 900) {
        const rw = vw * 0.5;
        unit = Math.min(rw / fp.W, (vh * 0.74) / fp.H);
        ox = vw * 0.93 - fp.W * unit;
        oy = (vh - fp.H * unit) / 2 + vh * 0.02;
      } else {
        const capEl = wrap.querySelector<HTMLElement>(".cap");
        const capH = capEl ? capEl.offsetHeight : 220;
        const top = Math.max(154, vh * 0.1);
        const bottom = vh - capH - 70;
        unit = Math.max(0.3, Math.min((vw * 0.9) / fp.W, (bottom - top) / fp.H));
        ox = (vw - fp.W * unit) / 2;
        oy = top;
      }
      dirty = true;
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);

    let target = 0,
      cur = 0,
      last = -1;
    const readScroll = () => {
      const r = wrap.getBoundingClientRect();
      target = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };
    readScroll();
    cur = target;
    window.addEventListener("scroll", readScroll, { passive: true });

    const caps = Array.from(wrap.querySelectorAll<HTMLElement>("[data-from]"));
    const hero = wrap.querySelector<HTMLElement>("[data-hero]")!;
    const cue = wrap.querySelector<HTMLElement>("[data-cue]")!;

    const place = (p: Piece, t: number, time: number) => {
      const e = easeOut(t);
      const drift = (1 - e) * (reduced ? 0 : 1);
      const sx = p.sx * vw + Math.sin(time * 0.0004 + p.phase) * 14 * drift * p.depth;
      const sy = p.sy * vh + Math.cos(time * 0.00033 + p.phase * 1.3) * 12 * drift * p.depth;
      p.cx = lerp(sx, ox + p.tx * unit, e);
      p.cy = lerp(sy, oy + p.ty * unit, e);
    };

    pieces.forEach((p) => place(p, 0, 0));

    const die = createDie(blocksRef.current!, () => (dirty = true), reduced);

    let raf = 0;
    let frame = 0;
    let placed = 0;
    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      cur += (target - cur) * (reduced ? 1 : 0.14);
      if (Math.abs(target - cur) < 0.0004) cur = target;
      const p = cur;
      const moved = p !== last;
      const drifting = !reduced && p < 0.62;

      if (moved) {
        last = p;
        const heroA = 1 - smooth(0.04, 0.15, p);
        hero.style.opacity = String(heroA);
        hero.style.transform = `translate3d(0,${(1 - heroA) * -40}px,0)`;
        hero.style.visibility = heroA < 0.01 ? "hidden" : "visible";
        cue.style.opacity = String(1 - smooth(0, 0.05, p));
        for (const c of caps) {
          const a = parseFloat(c.dataset.from!);
          const b = parseFloat(c.dataset.to!);
          const o = Math.min(smooth(a, a + 0.04, p), 1 - smooth(b - 0.04, b, p));
          c.style.opacity = String(o);
          c.style.transform = `translate3d(0,${(1 - o) * 26}px,0)`;
          c.style.visibility = o < 0.01 ? "hidden" : "visible";
        }
      }
      // Nothing is moving: skip the frame entirely.
      const busy = die.active();
      if (!moved && !drifting && !dirty && !busy) return;
      // Pure drift (hero state) only needs ~30fps.
      if (!moved && !dirty && !busy && drifting && frame++ & 1) return;
      dirty = false;

      placed = 0;
      for (const pc of pieces) {
        pc.t = clamp((p - pc.delay) / DUR);
        if (pc.t >= 1) placed++;
        place(pc, pc.t, time);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      const fgRgb = light ? "14,14,16" : "242,237,225";

      // die outline and bond pads, fading in as the floorplan forms
      const ca = smooth(0.35, 0.8, p);
      if (ca > 0.01) {
        const pad = 16;
        die.substrate(ctx, ox - pad, oy - pad, fp.W * unit + pad * 2, fp.H * unit + pad * 2, ca);
        ctx.save();
        ctx.globalAlpha = ca * 0.9;
        ctx.fillStyle = `rgba(${fgRgb},0.7)`;
        ctx.font = '500 11px "HNLT Ex", sans-serif';
        ctx.fillText(`${fp.name.toUpperCase()}  ·  ${fp.W} × ${fp.H}`, ox - pad, oy - pad - 10);
        ctx.restore();
      }

      die.begin(pieces, unit, vw, vh, dpr, p, light);
      for (const pc of drawOrder) {
        const e = easeOut(pc.t);
        const z = (1 - pc.t) * (1 - pc.t);
        const scale = lerp(pc.depth, 1, e) * (1 + 0.28 * z);
        const rot = pc.rot0 * (1 - e) * (1 - e) + Math.sin(pc.t * Math.PI * 3) * 0.05 * (1 - pc.t);
        const shade = light ? 0.14 + 0.24 * z : 0.2 + 0.3 * z;
        const flash = pc.t > 0 ? clamp(1 - Math.abs(pc.t - 0.94) / 0.06) * 0.55 : 0;
        die.add(pc.id, pc.cx, pc.cy, rot, scale, 3 + z * 26, shade, flash);
      }
      die.flush();
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      die.destroy();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", readScroll);
    };
  }, [fp]);

  const toStory = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById("story")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={wrapRef} className="scene" id="top" aria-label="Introduction: Viraj Shah, and a floorplan assembling as you scroll">
      <div className="scene-stick">
        <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />
        <canvas ref={blocksRef} className="scene-canvas" aria-hidden="true" />
        <div className="scene-vignette" aria-hidden="true" />

        <div className="scene-hero" data-hero>
          <div className="scene-portrait">
            <img src={`${import.meta.env.BASE_URL}img/viraj-bw.jpg`} alt="Portrait of Viraj Shah" fetchPriority="high" />
          </div>
          <p className="kicker">Robotics · FPGA hardware · Chip-design research</p>
          <h1 className="scene-name">
            <span>Viraj</span>
            <span>Shah</span>
          </h1>
          <p className="scene-tag">I take things that don’t work and make them work.</p>
          <p className="scene-meta">Cary, North Carolina · Green Level High School ’28</p>
          <a className="scene-jump" href="#story" onClick={toStory}>Read the story <span aria-hidden="true">↓</span></a>
        </div>

        <div className="scene-cue" data-cue aria-hidden="true">
          <span>Scroll</span>
          <i />
        </div>

        <div className="scene-caps">
          <div className="cap" data-from="0.13" data-to="0.36">
            <span className="cap-n">01 · The pieces</span>
            <h2>
              Robots, an FPGA <br /> <em>and a nonprofit</em>
            </h2>
            <p>I also have a research paper, a piano and a lathe (it’s an odd mix, I know).</p>
          </div>
          <div className="cap" data-from="0.38" data-to="0.64">
            <span className="cap-n">02 · Placement</span>
            <h2>
              Packing blocks, <br /> <em>shortening wires</em>
            </h2>
            <p>A floorplanner has to fit every block on the chip without wasting space, and keep connected blocks close together.</p>
          </div>
          <div className="cap" data-from="0.66" data-to="0.88">
            <span className="cap-n">03 · Placed</span>
            <h2>
              200 blocks, <br /> <em>no overlaps</em>
            </h2>
            <p>These are the real blocks from GSRC n200, one of the benchmarks in my floorplanning research.</p>
          </div>
          <div className="cap cap-last" data-from="0.9" data-to="1.01">
            <span className="cap-n">04 · How I got here</span>
            <a className="cap-link" href="#story" onClick={toStory}>
              Read the story <b aria-hidden="true">↓</b>
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
