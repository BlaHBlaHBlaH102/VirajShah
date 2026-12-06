import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks";

type Block = { w: number; h: number; x: number; y: number };
type Floorplan = {
  name: string;
  W: number;
  H: number;
  utilization: number;
  blocks: Block[];
  nets: number[][];
};

const PALETTE = [
  "#FF4D2E", // vermilion
  "#FFB300", // amber
  "#2F6BFF", // blue
  "#16C79A", // mint
  "#A855F7", // violet
  "#FF5FA2", // pink
  "#00B8D9", // cyan
  "#F2EDE1", // bone (charcoal in light mode)
];
const CHARCOAL = "#34343A";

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
  w: number; // design units
  h: number;
  tx: number; // target center (design units)
  ty: number;
  sx: number; // start center (viewport fraction)
  sy: number;
  rot0: number;
  depth: number;
  phase: number;
  delay: number;
  ci: number;
  label: string;
  // live
  cx: number;
  cy: number;
  t: number;
};

export default function FloorplanScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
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
    const hud = hudRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = prefersReducedMotion();
    const rnd = mulberry32(1337);
    const n = fp.blocks.length;

    // Build pieces. Drop order: bottom of the chip lands first, so the floorplan stacks upward.
    const order = fp.blocks
      .map((b, i) => ({ i, y: b.y + b.h / 2 }))
      .sort((a, b) => b.y - a.y)
      .map((o) => o.i);
    const rank = new Array(n);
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
      ci: Math.floor(rnd() * PALETTE.length),
      label: `sb${i}`,
      cx: 0,
      cy: 0,
      t: 0,
    }));
    const DUR = 0.2;
    const sumArea = pieces.reduce((s, p) => s + p.w * p.h, 0);

    // layout
    let vw = 0,
      vh = 0,
      dpr = 1,
      unit = 1,
      ox = 0,
      oy = 0;
    const layout = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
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
        // stacked layout: the floorplan lives above the caption, so measure the caption and leave room for it
        oy = Math.max(vh * 0.1, 96);
        let capH = 0;
        let capBottom = 168;
        wrap.querySelectorAll<HTMLElement>(".cap:not(.cap-last)").forEach((c) => {
          capH = Math.max(capH, c.offsetHeight);
          capBottom = parseFloat(getComputedStyle(c).bottom) || capBottom;
        });
        const avail = Math.max(vh * 0.22, vh - capBottom - capH - oy - 14);
        unit = Math.min((vw * 0.9) / fp.W, Math.min(vh * 0.46, avail) / fp.H);
        ox = (vw - fp.W * unit) / 2;
      }
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);
    document.fonts?.ready.then(layout);

    // scroll progress
    let target = 0,
      cur = 0;
    const readScroll = () => {
      const r = wrap.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      target = clamp(-r.top / Math.max(1, total));
    };
    readScroll();
    cur = target;
    window.addEventListener("scroll", readScroll, { passive: true });

    // HUD refs
    const q = (s: string) => hud.querySelector<HTMLElement>(s)!;
    const elHp = q("[data-hpwl]");
    const elHpBar = q("[data-hpbar]");
    const elDead = q("[data-dead]");
    const elPlaced = q("[data-placed]");
    const elRatio = q("[data-ratio]");
    const caps = Array.from(wrap.querySelectorAll<HTMLElement>("[data-from]"));
    const hero = wrap.querySelector<HTMLElement>("[data-hero]")!;
    const cue = wrap.querySelector<HTMLElement>("[data-cue]")!;
    const hudBox = wrap.querySelector<HTMLElement>("[data-hud]")!;
    const vig = wrap.querySelector<HTMLElement>(".scene-vignette")!;

    let hp0 = 0;
    let hpEnd = 0;
    const computeHpwl = () => {
      let tot = 0;
      for (const net of fp.nets) {
        let x0 = 1e9,
          x1 = -1e9,
          y0 = 1e9,
          y1 = -1e9;
        for (const k of net) {
          const p = pieces[k];
          if (p.cx < x0) x0 = p.cx;
          if (p.cx > x1) x1 = p.cx;
          if (p.cy < y0) y0 = p.cy;
          if (p.cy > y1) y1 = p.cy;
        }
        tot += x1 - x0 + (y1 - y0);
      }
      return tot / unit; // back to design units
    };

    const place = (p: Piece, t: number, time: number) => {
      const e = easeOut(t);
      const drift = (1 - e) * (reduced ? 0 : 1);
      const sx = p.sx * vw + Math.sin(time * 0.0004 + p.phase) * 14 * drift * p.depth;
      const sy = p.sy * vh + Math.cos(time * 0.00033 + p.phase * 1.3) * 12 * drift * p.depth;
      p.cx = lerp(sx, ox + p.tx * unit, e);
      p.cy = lerp(sy, oy + p.ty * unit, e);
    };

    // measure the endpoints once (t=1 everywhere / t=0 everywhere)
    pieces.forEach((p) => place(p, 1, 0));
    hpEnd = computeHpwl();
    pieces.forEach((p) => place(p, 0, 0));
    hp0 = computeHpwl();

    let raf = 0;
    let lastHud = 0;
    const draw = (time: number) => {
      cur += (target - cur) * (reduced ? 1 : 0.1);
      if (Math.abs(target - cur) < 0.0002) cur = target;
      const p = cur;

      // phases
      const heroA = 1 - smooth(0.05, 0.16, p);
      hero.style.opacity = String(heroA);
      hero.style.transform = `translateY(${(-1 + heroA) * 40}px)`;
      hero.style.pointerEvents = heroA < 0.2 ? "none" : "auto";
      cue.style.opacity = String(1 - smooth(0, 0.05, p));
      vig.style.opacity = String(1 - smooth(0.62, 0.85, p));
      hudBox.style.opacity = String(smooth(0.1, 0.18, p));
      for (const c of caps) {
        const a = parseFloat(c.dataset.from!);
        const b = parseFloat(c.dataset.to!);
        const inA = smooth(a, a + 0.04, p);
        const outA = 1 - smooth(b - 0.04, b, p);
        const o = Math.min(inA, outA);
        c.style.opacity = String(o);
        c.style.transform = `translateY(${(1 - o) * 26}px)`;
        c.style.visibility = o < 0.01 ? "hidden" : "visible";
      }

      // update pieces
      let placed = 0;
      for (const pc of pieces) {
        pc.t = clamp((p - pc.delay) / DUR);
        if (pc.t >= 1) placed++;
        place(pc, pc.t, time);
      }

      // draw
      const light = document.documentElement.dataset.theme === "light";
      const fgRgb = light ? "14,14,16" : "242,237,225";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // chip outline (fades in as the floorplan forms)
      const ca = smooth(0.35, 0.8, p);
      if (ca > 0.01) {
        const pad = 14;
        ctx.save();
        ctx.globalAlpha = ca * 0.9;
        ctx.strokeStyle = `rgba(${fgRgb},0.55)`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 5]);
        ctx.strokeRect(ox - pad, oy - pad, fp.W * unit + pad * 2, fp.H * unit + pad * 2);
        ctx.setLineDash([]);
        ctx.fillStyle = `rgba(${fgRgb},0.7)`;
        ctx.font = '500 11px "HNLT Ex", sans-serif';
        ctx.fillText(`${fp.name.toUpperCase()}  ·  ${fp.W} × ${fp.H}`, ox - pad, oy - pad - 10);
        ctx.restore();
      }

      // nets: 3 length buckets so long wires read hot and short wires read cool
      const buckets: [string, Path2D][] = [
        [light ? "rgba(216,56,26,0.42)" : "rgba(255,92,64,0.34)", new Path2D()],
        [light ? "rgba(178,111,0,0.34)" : "rgba(255,196,64,0.22)", new Path2D()],
        [light ? "rgba(14,14,16,0.26)" : "rgba(210,235,255,0.2)", new Path2D()],
      ];
      const long = Math.max(vw, vh) * 0.34;
      const mid = long * 0.34;
      for (const net of fp.nets) {
        let mx = 0,
          my = 0;
        for (const k of net) {
          mx += pieces[k].cx;
          my += pieces[k].cy;
        }
        mx /= net.length;
        my /= net.length;
        for (const k of net) {
          const pc = pieces[k];
          const d = Math.hypot(pc.cx - mx, pc.cy - my);
          const b = d > long ? buckets[0][1] : d > mid ? buckets[1][1] : buckets[2][1];
          b.moveTo(mx, my);
          b.lineTo(pc.cx, pc.cy);
        }
      }
      ctx.lineWidth = 1;
      for (const [col, path] of buckets) {
        ctx.strokeStyle = col;
        ctx.stroke(path);
      }

      // blocks: far ones first (smaller depth), landed ones last
      const sorted = pieces.slice().sort((a, b) => a.depth * (1 - a.t) - b.depth * (1 - b.t));
      for (const pc of sorted) {
        const e = easeOut(pc.t);
        const z = (1 - pc.t) * (1 - pc.t);
        const s = lerp(pc.depth, 1, e) * (1 + 0.28 * z);
        const w = pc.w * unit * s;
        const h = pc.h * unit * s;
        const rot = pc.rot0 * (1 - e) * (1 - e) + Math.sin(pc.t * Math.PI * 3) * 0.05 * (1 - pc.t);
        ctx.save();
        ctx.translate(pc.cx, pc.cy);
        ctx.rotate(rot);

        // cast shadow grows with height above the die
        const sh = 3 + z * 26;
        ctx.fillStyle = light ? `rgba(60,40,10,${0.14 + 0.24 * z})` : `rgba(0,0,0,${0.18 + 0.3 * z})`;
        ctx.beginPath();
        ctx.roundRect(-w / 2 + sh * 0.6, -h / 2 + sh, w, h, 3);
        ctx.fill();

        const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
        const base = light && pc.ci === 7 ? CHARCOAL : PALETTE[pc.ci];
        g.addColorStop(0, shade(base, 0.16));
        g.addColorStop(1, shade(base, -0.14));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(4, w / 5, h / 5));
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = light ? "rgba(14,14,16,0.45)" : "rgba(10,10,11,0.55)";
        ctx.stroke();

        // landing flash
        const flash = clamp(1 - Math.abs(pc.t - 0.94) / 0.06) * (pc.t > 0 ? 1 : 0);
        if (flash > 0.01) {
          ctx.fillStyle = `rgba(255,255,255,${flash * 0.55})`;
          ctx.fill();
        }

        if (w > 38 && h > 20 && pc.t > 0.9) {
          ctx.fillStyle = light && pc.ci === 7 ? "rgba(242,237,225,0.8)" : "rgba(10,10,11,0.62)";
          ctx.font = '500 10px "HNLT Cn", sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(pc.label, 0, 0);
        }
        ctx.restore();
      }

      // HUD (throttled)
      if (time - lastHud > 60) {
        lastHud = time;
        const hp = computeHpwl();
        // bounding box of the arrangement in design units
        let bx0 = 1e9,
          bx1 = -1e9,
          by0 = 1e9,
          by1 = -1e9;
        for (const pc of pieces) {
          bx0 = Math.min(bx0, pc.cx - (pc.w * unit) / 2);
          bx1 = Math.max(bx1, pc.cx + (pc.w * unit) / 2);
          by0 = Math.min(by0, pc.cy - (pc.h * unit) / 2);
          by1 = Math.max(by1, pc.cy + (pc.h * unit) / 2);
        }
        const bboxA = ((bx1 - bx0) * (by1 - by0)) / (unit * unit);
        const dead = clamp(1 - sumArea / bboxA);
        elHp.textContent = Math.round(hp).toLocaleString("en-US");
        elHpBar.style.transform = `scaleX(${clamp((hp - hpEnd) / (hp0 - hpEnd)) * 0.92 + 0.08})`;
        elDead.textContent = (dead * 100).toFixed(1) + "%";
        elPlaced.textContent = `${placed}/${n}`;
        elRatio.textContent = (hp / hpEnd).toFixed(2) + "×";
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", readScroll);
    };
  }, [fp]);

  return (
    <section ref={wrapRef} className="scene" id="top" aria-label="Introduction: a floorplan assembling as you scroll">
      <div className="scene-stick">
        <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />
        <div className="scene-vignette" aria-hidden="true" />

        <div className="scene-hero" data-hero>
          <p className="kicker">Maker · Chip-design researcher · Hardware builder</p>
          <h1 className="scene-name">
            <span>Viraj</span>
            <span>Shah</span>
          </h1>
          <p className="scene-tag">
            I place the blocks that make a chip, and I build the devices that keep people safe online.
          </p>
          <p className="scene-meta">Cary, North Carolina · Green Level High School ’28</p>
        </div>

        <div className="scene-cue" data-cue aria-hidden="true">
          <span>Scroll</span>
          <i />
        </div>

        <div className="scene-caps">
          <div className="cap" data-from="0.13" data-to="0.36">
            <span className="cap-n">01 — Scattered</span>
            <h2>
              100 blocks.
              <br />
              <em>576 nets.</em> No order.
            </h2>
            <p>
              A floorplanner decides where every macro on a chip goes. Start anywhere and the wires are
              long, slow, and power-hungry.
            </p>
          </div>
          <div className="cap" data-from="0.38" data-to="0.64">
            <span className="cap-n">02 — The objective</span>
            <h2>
              Pack tight.
              <br />
              <em>Wire short.</em>
            </h2>
            <p>
              No overlaps, minimal dead space, minimal half-perimeter wirelength (HPWL). With 100 blocks
              there are more sequence pairs than atoms in the universe, so the search has to be clever.
            </p>
          </div>
          <div className="cap" data-from="0.66" data-to="0.88">
            <span className="cap-n">03 — Legal &amp; dense</span>
            <h2>
              One answer.
              <br />
              <em>Zero overlaps.</em>
            </h2>
            <p>
              The reference floorplan for the GSRC n100 benchmark: the same testbed my research runs on.
              Every block you just watched land is real benchmark geometry.
            </p>
          </div>
          <div className="cap cap-last" data-from="0.9" data-to="1.01">
            <span className="cap-n">So, how should AI help?</span>
            <a className="cap-link" href="#research">
              Read the research <b aria-hidden="true">↓</b>
            </a>
          </div>
        </div>

        <div className="hud" data-hud ref={hudRef}>
          <div className="hud-row">
            <span className="hud-k">HPWL</span>
            <span className="hud-v" data-hpwl>—</span>
          </div>
          <div className="hud-bar" aria-hidden="true">
            <i data-hpbar />
          </div>
          <div className="hud-grid">
            <div>
              <span className="hud-k">vs. optimum</span>
              <span className="hud-s" data-ratio>—</span>
            </div>
            <div>
              <span className="hud-k">Dead space</span>
              <span className="hud-s" data-dead>—</span>
            </div>
            <div>
              <span className="hud-k">Placed</span>
              <span className="hud-s" data-placed>—</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  const f = (c: number) => Math.round(clamp(c + (amt >= 0 ? (255 - c) * amt : c * amt), 0, 255));
  r = f(r);
  g = f(g);
  b = f(b);
  return `rgb(${r},${g},${b})`;
}
