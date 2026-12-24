import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "../hooks";

export type Shot = { small: string; cap: string; ar: number };

const SPAN = 60; // photos cover this many degrees either side of the equator
const MAX_TILT = 0.42;
const rad = THREE.MathUtils.degToRad;

/** One slot per photo, in order around the globe. Bands nearer the poles are shorter, so they hold fewer. */
function layout(n: number) {
  const bands = Math.max(3, Math.round(Math.sqrt(n / 2))); // keeps the tiles close to 3:2
  const height = (2 * SPAN) / bands;
  const lats = Array.from({ length: bands }, (_, i) => SPAN - (i + 0.5) * height);
  const len = lats.map((lat) => Math.cos(rad(lat)));
  const total = len.reduce((a, b) => a + b, 0);
  const slots: { lat: number; lon: number; step: number }[] = [];
  let sum = 0;
  let used = 0;
  lats.forEach((lat, row) => {
    sum += len[row];
    const count = Math.round((n * sum) / total) - used;
    used += count;
    const step = 360 / count;
    for (let i = 0; i < count; i++) slots.push({ lat, lon: (i + (row % 2) / 2) * step, step });
  });
  slots.sort((a, b) => a.lon - b.lon || b.lat - a.lat);
  return { slots, height, gap: height / 10 };
}

/** A rectangle of the sphere's surface, with the photo cover-cropped into it. */
function patch(lat: number, lon: number, dLon: number, dLat: number, imageAr: number) {
  const tileAr = (dLon * Math.cos(rad(lat))) / dLat;
  const su = Math.min(1, tileAr / imageAr);
  const sv = Math.min(1, imageAr / tileAr);
  const g = new THREE.PlaneGeometry(1, 1, 10, 8);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const a = rad(lon + pos.getX(i) * dLon);
    const b = rad(lat + pos.getY(i) * dLat);
    pos.setXYZ(i, Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a));
    uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * su, 0.5 + (uv.getY(i) - 0.5) * sv);
  }
  g.computeBoundingSphere();
  return g;
}

export default function PhotoSphere({ shots, onOpen, onFail }: { shots: Shot[]; onOpen: (i: number) => void; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [caption, setCaption] = useState("");
  const open = useRef(onOpen);
  open.current = onOpen;
  const fail = useRef(onFail);
  fail.current = onFail;

  useEffect(() => {
    const box = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      fail.current();
      return;
    }
    const canvas = renderer.domElement;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "application");
    canvas.setAttribute("aria-label", "Photo sphere. Use the arrow keys to turn it and Enter to open the photo facing you.");
    box.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    const globe = new THREE.Group();
    scene.add(globe);

    // solid core, so the far side does not show through the gaps
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 48), new THREE.MeshBasicMaterial());
    globe.add(core);
    const applyTheme = () => {
      const light = document.documentElement.dataset.theme === "light";
      core.material.color.set(light ? "#d9d4c7" : "#18181b");
    };
    applyTheme();
    const mo = new MutationObserver(applyTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const { slots, height, gap } = layout(shots.length);
    const loader = new THREE.TextureLoader();
    const tiles = shots.map((s, i) => {
      const { lat, lon, step } = slots[i];
      const material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 });
      const mesh = new THREE.Mesh(patch(lat, lon, step - gap, height - gap, s.ar), material);
      mesh.userData.i = i;
      globe.add(mesh);
      material.map = loader.load(s.small, () => {
        material.opacity = 1;
      });
      material.map.colorSpace = THREE.SRGBColorSpace;
      material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return mesh;
    });

    const resize = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const half = rad(camera.fov / 2);
      const narrow = Math.min(half, Math.atan(Math.tan(half) * camera.aspect));
      camera.position.z = 1.03 / Math.sin(narrow);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);

    const ray = new THREE.Raycaster();
    const pick = (x: number, y: number): number | null => {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera);
      const hit = ray.intersectObjects([core, ...tiles], false)[0];
      return hit && hit.object !== core ? (hit.object.userData.i as number) : null;
    };

    const reduced = prefersReducedMotion();
    let yaw = -1.5; // opens a quarter turn in, on the first trip
    let pitch = 0;
    let vYaw = 0;
    let vPitch = 0;
    let drag: { id: number; x: number; y: number; travel: number } | null = null;
    let touched = false;
    let still = false; // the last press did not drag
    const tilt = (v: number) => THREE.MathUtils.clamp(v, -MAX_TILT, MAX_TILT);

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, travel: 0 };
      vYaw = vPitch = 0;
      touched = true;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (drag && drag.id === e.pointerId) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag.x = e.clientX;
        drag.y = e.clientY;
        drag.travel += Math.abs(dx) + Math.abs(dy);
        const k = Math.PI / Math.max(240, Math.min(box.clientWidth, box.clientHeight));
        vYaw = dx * k;
        vPitch = dy * k;
        yaw += vYaw;
        pitch = tilt(pitch + vPitch);
      } else if (e.pointerType === "mouse") {
        const i = pick(e.clientX, e.clientY);
        canvas.style.cursor = i === null ? "grab" : "pointer";
        setCaption(i === null ? "" : shots[i].cap);
      }
    };
    const up = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      still = e.type === "pointerup" && drag.travel < 8;
      if (still) vYaw = vPitch = 0;
      drag = null;
    };
    // Opens on click, not pointerup: on a phone the click comes later and would land on the open photo and close it.
    const click = (e: MouseEvent) => {
      if (!still) return;
      // a tap in the gap between two photos opens the one beside it
      for (const [dx, dy] of [[0, 0], [0, 5], [0, -5], [5, 0], [-5, 0], [5, 5], [-5, -5], [5, -5], [-5, 5]]) {
        const i = pick(e.clientX + dx, e.clientY + dy);
        if (i !== null) return open.current(i);
      }
    };
    const key = (e: KeyboardEvent) => {
      const turn: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (turn[e.key]) {
        e.preventDefault();
        touched = true;
        yaw += turn[e.key][0] * 0.2;
        pitch = tilt(pitch + turn[e.key][1] * 0.2);
      } else if (e.key === "Enter") {
        const r = canvas.getBoundingClientRect();
        const i = pick(r.left + r.width / 2, r.top + r.height / 2);
        if (i !== null) open.current(i);
      }
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("click", click);
    canvas.addEventListener("keydown", key);

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!drag) {
        yaw += vYaw;
        pitch = tilt(pitch + vPitch);
        vYaw *= 0.93;
        vPitch *= 0.93;
        if (!touched && !reduced) yaw += 0.0016;
      }
      globe.rotation.set(pitch, yaw, 0);
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      for (const m of [core, ...tiles]) {
        m.geometry.dispose();
        m.material.map?.dispose();
        m.material.dispose();
      }
      renderer.dispose();
      canvas.remove();
    };
  }, [shots]);

  return (
    <div className="sphere">
      <div className="sphere-stage" ref={host} />
      <p className="gallery-note sphere-note" aria-live="polite">{caption || "Drag to turn. Click a photo to open it."}</p>
    </div>
  );
}
