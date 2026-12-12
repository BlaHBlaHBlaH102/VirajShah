// The floorplan blocks drawn as silicon: grey layout patterns, tinted by a thin-film rainbow that moves
// with the pointer and the scroll, the way a die changes colour when you tilt it under a light.
// The patterns are painted once into an atlas; the GPU places and tints all the blocks in one draw call.

type Rnd = () => number;
const grey = (v: number) => `rgb(${v},${v},${v})`;

function mulberry32(a: number): Rnd {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Painter = (g: CanvasRenderingContext2D, w: number, h: number, r: Rnd) => void;

const fill = (g: CanvasRenderingContext2D, v: number, x: number, y: number, w: number, h: number) => {
  g.fillStyle = grey(v);
  g.fillRect(x, y, w, h);
};

/** memory: banks of very regular cells with decoder strips between them */
const sram: Painter = (g, w, h, r) => {
  fill(g, 92, 0, 0, w, h);
  const nx = Math.max(1, Math.round(w / 34)), ny = Math.max(1, Math.round(h / 28));
  const bw = w / nx, bh = h / ny;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x = i * bw + 2, y = j * bh + 2;
      fill(g, 118 + ((r() * 24) | 0), x, y, bw - 4, bh - 4);
      for (let u = 0; u < bw - 4; u += 3) fill(g, 160, x + u, y, 1, bh - 4);
      for (let v = 0; v < bh - 4; v += 3) fill(g, 66, x, y + v, bw - 4, 1);
      fill(g, 205, x, y + (bh - 4) / 2 - 1, bw - 4, 2);
    }
};

/** standard cells: rows of small gates of uneven width between power rails */
const logic: Painter = (g, w, h, r) => {
  fill(g, 78, 0, 0, w, h);
  for (let y = 1; y < h; y += 5) {
    for (let x = 0; x < w; ) {
      const cw = 1 + ((r() * 5) | 0);
      fill(g, 72 + ((r() * 120) | 0), x, y, cw, 3);
      x += cw + 1;
    }
    fill(g, 45, 0, y + 3, w, 1);
  }
  for (let x = 8 + r() * 10; x < w; x += 22) fill(g, 184, x, 0, 1.5, h);
};

/** datapath: identical bit slices side by side, control lines across them */
const datapath: Painter = (g, w, h, r) => {
  fill(g, 84, 0, 0, w, h);
  const slice = Array.from({ length: 24 }, () => [r() * h, 2 + r() * 9, 110 + ((r() * 100) | 0)]);
  for (let x = 1; x < w; x += 6) {
    fill(g, 108, x, 0, 4, h);
    for (const [y, sh, v] of slice) fill(g, v, x, y, 4, sh);
  }
  for (let y = 6; y < h; y += 11 + r() * 12) fill(g, r() < 0.5 ? 210 : 52, 0, y, w, 1.5);
};

/** routing: long parallel wires with bends and vias */
const routing: Painter = (g, w, h, r) => {
  fill(g, 96, 0, 0, w, h);
  g.lineWidth = 1.5;
  for (let y = 2; y < h; y += 4) {
    const x1 = r() * w * 0.7, drop = 4 + r() * 14;
    g.strokeStyle = grey(140 + ((r() * 80) | 0));
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(x1, y);
    g.lineTo(x1 + drop, y + drop);
    g.lineTo(w, y + drop);
    g.stroke();
    fill(g, 232, x1 - 1.5, y - 1.5, 3, 3);
  }
  for (let x = 5; x < w; x += 17) fill(g, 58, x, 0, 2, h);
};

/** analog: a matched capacitor array inside a guard ring */
const caps: Painter = (g, w, h, r) => {
  fill(g, 70, 0, 0, w, h);
  const p = 10;
  const ox = ((w - 6) % p) / 2 + 3, oy = ((h - 6) % p) / 2 + 3;
  for (let x = ox; x + p <= w - 2; x += p)
    for (let y = oy; y + p <= h - 2; y += p) {
      fill(g, 196, x + 1, y + 1, p - 2, p - 2);
      fill(g, 126 + ((r() * 30) | 0), x + 2.5, y + 2.5, p - 5, p - 5);
    }
};

const PAINT: Painter[] = [sram, logic, datapath, routing, caps];

function kindOf(id: number) {
  const r = mulberry32(id * 7919 + 17)();
  return r < 0.42 ? 0 : r < 0.66 ? 1 : r < 0.79 ? 2 : r < 0.9 ? 3 : 4;
}

/** paint block `id` at the current origin */
function paint(g: CanvasRenderingContext2D, id: number, w: number, h: number) {
  const kind = kindOf(id);
  const r = mulberry32(id * 104729 + 3);
  g.save();
  g.beginPath();
  g.rect(0, 0, w, h);
  g.clip();
  g.save();
  // long thin blocks run their pattern along the long side
  if (h > w * 1.4) {
    g.translate(w, 0);
    g.rotate(Math.PI / 2);
    PAINT[kind](g, h, w, r);
  } else PAINT[kind](g, w, h, r);
  g.restore();
  // power ring around every macro
  g.strokeStyle = grey(182);
  g.lineWidth = 1;
  g.strokeRect(1.5, 1.5, w - 3, h - 3);
  g.strokeStyle = grey(30);
  g.strokeRect(0.5, 0.5, w - 1, h - 1);
  g.restore();
}

type Slot = { u0: number; v0: number; u1: number; v1: number; w: number; h: number; kind: number };

/** pack every block into one canvas, shelf by shelf */
function buildAtlas(sizes: { w: number; h: number }[], dpr: number, limit: number) {
  const pad = 2;
  let scale = dpr, width = 0, height = 0;
  let spots: [number, number][] = [];
  const order = sizes.map((_, i) => i).sort((i, j) => sizes[j].h - sizes[i].h);
  for (;;) {
    width = Math.min(2048, limit);
    let x = pad, y = pad, row = 0;
    spots = new Array(sizes.length);
    for (const i of order) {
      const w = Math.ceil(sizes[i].w * scale), h = Math.ceil(sizes[i].h * scale);
      if (x + w + pad > width) {
        x = pad;
        y += row + pad;
        row = 0;
      }
      spots[i] = [x, y];
      x += w + pad;
      row = Math.max(row, h);
    }
    height = y + row + pad;
    if (height <= limit) break;
    scale *= 0.85;
  }
  const el = document.createElement("canvas");
  el.width = width;
  el.height = height;
  const g = el.getContext("2d")!;
  const slots: Slot[] = sizes.map(({ w, h }, i) => {
    const [x, y] = spots[i];
    g.setTransform(scale, 0, 0, scale, x, y);
    paint(g, i, w, h);
    return { u0: x / width, v0: y / height, u1: (x + w * scale) / width, v1: (y + h * scale) / height, w, h, kind: kindOf(i) };
  });
  return { el, slots };
}

const VERT = `
attribute vec2 pos; attribute vec2 uv; attribute vec2 info;
uniform mediump vec2 res;
varying vec2 vUv; varying vec2 vPos; varying vec2 vInfo;
void main() {
  vUv = uv; vPos = pos; vInfo = info;
  gl_Position = vec4(pos.x / res.x * 2.0 - 1.0, 1.0 - pos.y / res.y * 2.0, 0.0, 1.0);
}`;

// info.x is the pattern kind, or -1 for a drop shadow; info.y is the landing flash, or the shadow's opacity
const FRAG = `
precision mediump float;
uniform sampler2D atlas;
uniform vec2 res;
uniform vec2 dir, light;
uniform float phase, glow;
uniform vec3 shadow;
varying vec2 vUv; varying vec2 vPos; varying vec2 vInfo;
vec3 hsl(float h, float s, float l) {
  vec3 k = clamp(abs(mod(h / 60.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return l + s * (k - 0.5) * (1.0 - abs(2.0 * l - 1.0));
}
void main() {
  if (vInfo.x < 0.0) { gl_FragColor = vec4(shadow * vInfo.y, vInfo.y); return; }
  float base = texture2D(atlas, vUv).r;
  // interference bands laid across the whole view, so neighbouring blocks share them
  float i = clamp(dot(vPos - res * 0.5, dir) / length(res) + 0.5, 0.0, 1.0) * 20.0;
  vec3 tint = hsl(mod(phase + i * 37.0 + vInfo.x * 17.0, 360.0), 0.52 + 0.10 * sin(i * 2.3), 0.48 + 0.09 * sin(i * 1.7));
  vec3 col = mix(2.0 * base * tint, 1.0 - 2.0 * (1.0 - base) * (1.0 - tint), step(0.5, base));
  float g = glow * max(0.0, 1.0 - distance(vPos, light) / 300.0);
  col = mix(col, sqrt(col), g);
  gl_FragColor = vec4(mix(col, vec3(1.0), vInfo.y), 1.0);
}`;

const STRIDE = 6; // floats per vertex

export function createDie(canvas: HTMLCanvasElement, wake: () => void, still: boolean) {
  const gl = canvas.getContext("webgl", { antialias: true, premultipliedAlpha: true });
  const goal = { x: 0.62, y: 0.4, on: 0 };
  const light = { ...goal };
  let atlas: ReturnType<typeof buildAtlas> | null = null;
  let atlasKey = "";
  let verts = new Float32Array(0);
  let n = 0;
  let uniforms: Record<string, WebGLUniformLocation | null> = {};

  const setup = () => {
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) console.error("die shader:", gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    ["pos", "uv", "info"].forEach((name, i) => {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, STRIDE * 4, i * 8);
    });
    uniforms = Object.fromEntries(["res", "dir", "light", "phase", "glow", "shadow"].map((u) => [u, gl.getUniformLocation(program, u)]));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    atlasKey = "";
  };
  setup();
  const lost = (e: Event) => e.preventDefault();
  const restored = () => {
    setup();
    wake();
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  const move = (e: PointerEvent) => {
    if (still) return;
    const r = canvas.getBoundingClientRect();
    goal.x = (e.clientX - r.left) / r.width;
    goal.y = (e.clientY - r.top) / r.height;
    goal.on = 1;
    wake();
  };
  const leave = () => {
    goal.on = 0;
    wake();
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);

  /** two triangles, rotated about the block centre */
  const quad = (cx: number, cy: number, cos: number, sin: number, x: number, y: number, w: number, h: number, t: Slot, a: number, b: number) => {
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) {
      const px = x + i * w, py = y + j * h;
      verts[n++] = cx + px * cos - py * sin;
      verts[n++] = cy + px * sin + py * cos;
      verts[n++] = i ? t.u1 : t.u0;
      verts[n++] = j ? t.v1 : t.v0;
      verts[n++] = a;
      verts[n++] = b;
    }
  };

  return {
    /** true while the light is still catching up with the pointer */
    active: () => Math.abs(goal.x - light.x) + Math.abs(goal.y - light.y) + Math.abs(goal.on - light.on) > 0.004,

    /** start a frame; block sizes are in CSS px and the patterns are repainted only when they change */
    begin(blocks: { w: number; h: number }[], unit: number, vw: number, vh: number, dpr: number, scroll: number, lightTheme: boolean) {
      light.x += (goal.x - light.x) * 0.09;
      light.y += (goal.y - light.y) * 0.09;
      light.on += (goal.on - light.on) * 0.09;
      n = 0;
      if (!gl) return;
      if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
        canvas.width = Math.round(vw * dpr);
        canvas.height = Math.round(vh * dpr);
      }
      const key = `${unit.toFixed(3)}@${dpr}`;
      if (key !== atlasKey) {
        atlasKey = key;
        atlas = buildAtlas(blocks.map((b) => ({ w: b.w * unit, h: b.h * unit })), dpr, gl.getParameter(gl.MAX_TEXTURE_SIZE));
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.el);
        verts = new Float32Array(blocks.length * 2 * 6 * STRIDE);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      const angle = 0.55 + (light.x - 0.5) * 1.1;
      gl.uniform2f(uniforms.res, vw, vh);
      gl.uniform2f(uniforms.dir, Math.cos(angle), Math.sin(angle));
      gl.uniform2f(uniforms.light, light.x * vw, light.y * vh);
      gl.uniform1f(uniforms.phase, (light.x * 300 + light.y * 190 + scroll * 220) % 360);
      gl.uniform1f(uniforms.glow, 0.5 * light.on);
      gl.uniform3f(uniforms.shadow, lightTheme ? 0.24 : 0, lightTheme ? 0.16 : 0, lightTheme ? 0.04 : 0);
    },

    /** queue one block and its drop shadow; later blocks sit on top */
    add(id: number, cx: number, cy: number, rot: number, s: number, drop: number, shade: number, flash: number) {
      if (!atlas) return;
      const t = atlas.slots[id];
      const w = t.w * s, h = t.h * s;
      const cos = Math.cos(rot), sin = Math.sin(rot);
      quad(cx, cy, cos, sin, -w / 2 + drop * 0.6, -h / 2 + drop, w, h, t, -1, shade);
      quad(cx, cy, cos, sin, -w / 2, -h / 2, w, h, t, t.kind, flash);
    },

    flush() {
      if (!gl) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, verts.subarray(0, n), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, n / STRIDE);
    },

    /** the die itself and its bond pads, behind the assembled blocks */
    substrate(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, alpha: number) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#121016";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#6d6878";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      const pitch = 17, size = 8;
      ctx.fillStyle = "#b9a57a";
      for (const [len, horizontal] of [[w, true], [h, false]] as const) {
        const n = Math.floor((len - 24) / pitch);
        for (let i = 0; i < n; i++) {
          const a = (len - (n - 1) * pitch) / 2 + i * pitch - size / 2;
          for (const side of [3, (horizontal ? h : w) - 3 - size])
            ctx.fillRect(horizontal ? x + a : x + side, horizontal ? y + side : y + a, size, size);
        }
      }
      ctx.restore();
    },

    destroy() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    },
  };
}
