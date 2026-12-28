import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  BOARD, CAPS, CRYSTAL, EDGE, HEADER, INDUCTOR, LEDS, MCU, MEM, MOUNTS, PMIC, RADIO, USB,
  pads, passives, signalVias, traces, vias, type Pt,
} from "./layout";

/* ---------- timing helpers ---------- */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 0 to 1 while `s` moves from a to b, eased at both ends. */
const span = (s: number, a: number, b: number) => {
  const t = clamp01((s - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- layer heights once pressed together ---------- */
const H = { core: 0.1, ground: 0.022, prepreg: 0.05, copper: 0.014, mask: 0.012 };
const Y = {
  core: 0,
  ground: H.core,
  prepreg: H.core + H.ground,
  copper: H.core + H.ground + H.prepreg,
  mask: H.core + H.ground + H.prepreg + 0.004,
};
const TOP = Y.mask + H.mask;
const GAP = 0.72; // distance between layers while the stack is open

/* ---------- geometry helpers ---------- */
function boardShape(grow = 0) {
  const w = BOARD.w / 2 + grow;
  const h = BOARD.h / 2 + grow;
  const r = BOARD.r;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h).lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h);
  return s;
}
function hole(x: number, y: number, r: number) {
  const p = new THREE.Path();
  p.absarc(x, y, r, 0, Math.PI * 2, true);
  return p;
}
/** Extrudes a shape drawn in board coordinates into a flat slab sitting on y = 0. */
function slab(shape: THREE.Shape, depth: number) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(Math.PI / 2);
  g.translate(0, depth, 0);
  return g;
}
function box(w: number, h: number, d: number, x = 0, y = 0, z = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
}

/**
 * All traces as one flat ribbon mesh. `aT` is the position along each trace (0 to 1) and
 * `aLen` the distance in board units; the shaders use them to draw traces on and run current.
 */
function traceGeometry() {
  const pos: number[] = [], nor: number[] = [], aT: number[] = [], aLen: number[] = [], idx: number[] = [];
  const vert = (x: number, y: number, t: number, len: number) => {
    pos.push(x, 0, y);
    nor.push(0, 1, 0);
    aT.push(t);
    aLen.push(len);
    return pos.length / 3 - 1;
  };
  traces.forEach(({ pts, w }, n) => {
    const seg = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += seg(pts[i - 1], pts[i]);
    const phase = (n * 0.37) % 1.6;
    let run = 0;
    pts.forEach((p, i) => {
      // round joint
      const c = vert(p[0], p[1], run / total, run + phase);
      const ring: number[] = [];
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        ring.push(vert(p[0] + Math.cos(a) * w / 2, p[1] + Math.sin(a) * w / 2, run / total, run + phase));
      }
      ring.forEach((v, k) => idx.push(c, ring[(k + 1) % 10], v));
      const q = pts[i + 1];
      if (!q) return;
      const l = seg(p, q);
      if (l < 1e-6) return;
      const nx = (-(q[1] - p[1]) / l) * (w / 2);
      const ny = ((q[0] - p[0]) / l) * (w / 2);
      const t0 = run / total, t1 = (run + l) / total;
      const a = vert(p[0] + nx, p[1] + ny, t0, run + phase);
      const b = vert(p[0] - nx, p[1] - ny, t0, run + phase);
      const d = vert(q[0] + nx, q[1] + ny, t1, run + l + phase);
      const e = vert(q[0] - nx, q[1] - ny, t1, run + l + phase);
      idx.push(a, d, b, b, d, e);
      run += l;
    });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("aT", new THREE.Float32BufferAttribute(aT, 1));
  g.setAttribute("aLen", new THREE.Float32BufferAttribute(aLen, 1));
  g.setIndex(idx);
  return g;
}

/* ---------- printed textures ---------- */
function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d");
  if (c) draw(c);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function silkscreen() {
  const k = 340; // pixels per board unit
  return canvasTexture(BOARD.w * k, BOARD.h * k, (c) => {
    c.translate((BOARD.w * k) / 2, (BOARD.h * k) / 2);
    c.scale(k, k);
    c.strokeStyle = c.fillStyle = "#eef6ff";
    c.lineWidth = 0.014;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const rect = (x: number, y: number, w: number, h: number) => c.strokeRect(x - w / 2, y - h / 2, w, h);
    const text = (s: string, x: number, y: number, size: number, weight = 500) => {
      c.save();
      c.translate(x, y);
      c.scale(size / 100, size / 100);
      c.font = `${weight} 100px ui-monospace, Menlo, Consolas, monospace`;
      c.fillText(s, 0, 0);
      c.restore();
    };
    rect(MCU.x, MCU.y, MCU.size + 0.08, MCU.size + 0.08);
    rect(MEM.x, MEM.y, MEM.w + 0.08, MEM.h + 0.08);
    rect(RADIO.x, RADIO.y, RADIO.w + 0.14, RADIO.h + 0.1);
    rect(PMIC.x, PMIC.y, PMIC.w + 0.04, PMIC.h + 0.08);
    rect(INDUCTOR.x, INDUCTOR.y, 0.56, 0.56);
    rect(CRYSTAL.x, CRYSTAL.y, CRYSTAL.w + 0.08, CRYSTAL.h + 0.08);
    rect(HEADER.x, HEADER.y, HEADER.pins * HEADER.pitch + 0.06, 0.42);
    CAPS.forEach(([x, y], i) => {
      c.beginPath();
      c.arc(x, y, 0.27, 0, Math.PI * 2);
      c.stroke();
      text(`C${20 + i}`, x, y + 0.36, 0.09);
    });
    passives.forEach((p) => text(p.ref, p.vertical ? p.x + 0.11 : p.x, p.vertical ? p.y : p.y + 0.12, 0.062));
    text("U2", MEM.x + 0.1, MEM.y + 0.55, 0.09);
    text("U3", RADIO.x + 0.42, RADIO.y + 0.58, 0.09);
    text("U4", PMIC.x, PMIC.y - 0.36, 0.09);
    text("Y1", CRYSTAL.x - 0.36, CRYSTAL.y, 0.09);
    text("J2", HEADER.x - 1.27, HEADER.y, 0.09);
    text("ELECTRONIC DIPLOMACY", 1.75, 1.93, 0.105, 700);
  });
}

function chipLabel(lines: string[], w = 512, h = 512) {
  return canvasTexture(w, h, (c) => {
    c.fillStyle = "#14181f";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#aebccd";
    c.textAlign = "center";
    c.textBaseline = "middle";
    lines.forEach((l, i) => {
      const size = i === 0 ? 0.17 : 0.09;
      c.font = `${i === 0 ? 700 : 500} ${Math.round(Math.min(w, h) * size)}px ui-monospace, Menlo, Consolas, monospace`;
      c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * Math.min(w, h) * 0.17);
    });
    c.beginPath();
    c.arc(w * 0.12, h * 0.12, Math.min(w, h) * 0.035, 0, Math.PI * 2);
    c.fill();
  });
}

/* ---------- the board ---------- */
export interface CircuitBoard {
  group: THREE.Group;
  /** `s` is the build position: 0 to 7, one unit per step. `time` drives the current flow. */
  update: (s: number, time: number) => void;
}

export function createBoard(): CircuitBoard {
  const group = new THREE.Group();
  const mat = {
    core: new THREE.MeshStandardMaterial({ color: "#7d6f38", roughness: 0.8, metalness: 0, envMapIntensity: 0.6 }),
    copper: new THREE.MeshStandardMaterial({ color: "#d07a44", roughness: 0.32, metalness: 0.9 }),
    prepreg: new THREE.MeshStandardMaterial({ color: "#9a8a4c", roughness: 0.6, transparent: true, opacity: 0.6 }),
    mask: new THREE.MeshPhysicalMaterial({
      color: "#02235c", roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.5, transparent: true, opacity: 0.88,
    }),
    gold: new THREE.MeshStandardMaterial({ color: "#e9bd62", roughness: 0.28, metalness: 0.95 }),
    tin: new THREE.MeshStandardMaterial({ color: "#c9d2dc", roughness: 0.3, metalness: 0.9 }),
    steel: new THREE.MeshStandardMaterial({ color: "#a9b4c0", roughness: 0.36, metalness: 0.92 }),
    plastic: new THREE.MeshStandardMaterial({ color: "#14181f", roughness: 0.62 }),
    ferrite: new THREE.MeshStandardMaterial({ color: "#3a4048", roughness: 0.8 }),
    ceramic: new THREE.MeshStandardMaterial({ color: "#b08a5e", roughness: 0.6 }),
  };

  const place = (geo: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = group) => {
    const m = new THREE.Mesh(geo, material);
    parent.add(m);
    return m;
  };

  /* --- layers --- */
  const drilled = (r: number) => {
    const s = boardShape();
    MOUNTS.forEach(([x, y]) => s.holes.push(hole(x, y, r)));
    return s;
  };
  const core = place(slab(drilled(0.12), H.core), mat.core);
  core.receiveShadow = true;

  const groundShape = boardShape(-0.05);
  MOUNTS.forEach(([x, y]) => groundShape.holes.push(hole(x, y, 0.2)));
  // clearance rings where signals pass through the plane
  signalVias.forEach(([x, y]) => groundShape.holes.push(hole(x, y, 0.07)));
  const ground = place(slab(groundShape, H.ground), mat.copper);
  ground.receiveShadow = true;

  const prepreg = place(slab(drilled(0.12), H.prepreg), mat.prepreg);

  /* --- signal copper --- */
  const signal = new THREE.Group();
  group.add(signal);
  const ribbon = traceGeometry();
  const reveal = { value: 0 };
  const traceMat = mat.copper.clone();
  traceMat.onBeforeCompile = (sh) => {
    sh.uniforms.uReveal = reveal;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aT;\nvarying float vT;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvT = aT;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uReveal;\nvarying float vT;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vT > uReveal) discard;")
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\nfloat tip = smoothstep(uReveal - 0.09, uReveal, vT) * step(uReveal, 1.0);\ntotalEmissiveRadiance += vec3(0.25, 0.85, 1.3) * tip;",
      );
  };
  place(ribbon, traceMat, signal).position.y = H.copper;

  const padGeo = mergeGeometries([
    ...pads.map((p) => box(p.w, H.copper + 0.02, p.h, p.x, (H.copper + 0.02) / 2, p.y)),
  ]);
  const padMesh = place(padGeo, mat.gold, signal);

  const ringGeo = mergeGeometries(
    MOUNTS.map(([x, y]) => {
      const g = new THREE.RingGeometry(0.12, 0.2, 32);
      g.rotateX(-Math.PI / 2);
      g.translate(x, H.copper + 0.02, y);
      return g;
    }),
  );
  place(ringGeo, mat.gold, signal);

  /* --- plated holes, unit height, scaled to reach through the open stack --- */
  const barrel = new THREE.CylinderGeometry(0.036, 0.036, 1, 12);
  barrel.translate(0, -0.5, 0);
  const viaMesh = new THREE.InstancedMesh(barrel, mat.gold, vias.length);
  const m4 = new THREE.Matrix4();
  vias.forEach(([x, y], i) => viaMesh.setMatrixAt(i, m4.makeTranslation(x, 0, y)));
  viaMesh.frustumCulled = false;
  group.add(viaMesh);

  /* --- solder mask and silkscreen --- */
  const mask = place(slab(drilled(0.2), H.mask), mat.mask);
  mask.receiveShadow = true;
  const silkMat = new THREE.MeshBasicMaterial({ map: silkscreen(), transparent: true, opacity: 0, depthWrite: false });
  const silkGeo = new THREE.PlaneGeometry(BOARD.w, BOARD.h);
  silkGeo.rotateX(-Math.PI / 2);
  const silk = place(silkGeo, silkMat);
  silk.renderOrder = 3;

  /* --- current flowing through the traces --- */
  const flow = { uTime: { value: 0 }, uPower: { value: 0 } };
  const pulseMat = new THREE.ShaderMaterial({
    uniforms: flow,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aLen; varying float vLen;
      void main() { vLen = aLen; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform float uPower; varying float vLen;
      void main() {
        float d = fract((uTime * 0.9 - vLen) / 1.6);
        float head = smoothstep(0.72, 1.0, 1.0 - d);
        gl_FragColor = vec4(vec3(0.2, 0.75, 1.0) * (0.22 + head * 1.3) * uPower, 1.0);
      }`,
  });
  const pulse = place(ribbon, pulseMat);
  pulse.renderOrder = 4;

  /* --- components --- */
  const parts: { obj: THREE.Group; delay: number }[] = [];
  const part = (x: number, y: number, build: (g: THREE.Group) => void) => {
    const g = new THREE.Group();
    g.position.set(x, 0, y);
    build(g);
    g.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
    });
    group.add(g);
    parts.push({ obj: g, delay: 0 });
  };
  const chip = (w: number, h: number, d: number, label: THREE.Texture, g: THREE.Group) => {
    const top = new THREE.MeshStandardMaterial({ map: label, roughness: 0.6 });
    const body = new THREE.Mesh(box(w, h, d, 0, 0.03 + h / 2, 0), [mat.plastic, mat.plastic, top, mat.plastic, mat.plastic, mat.plastic]);
    g.add(body);
  };
  /** Gull-wing legs along the left/right sides, and optionally top/bottom. */
  const legs = (n: number, pitch: number, reach: number, half: number, all: boolean) => {
    const out: THREE.BufferGeometry[] = [];
    const len = reach - half + 0.05;
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * pitch;
      for (const s of [-1, 1]) {
        out.push(box(len, 0.02, 0.045, s * (half + len / 2 - 0.01), 0.03, o));
        out.push(box(0.02, 0.07, 0.045, s * (half + 0.01), 0.06, o));
        if (all) {
          out.push(box(0.045, 0.02, len, o, 0.03, s * (half + len / 2 - 0.01)));
          out.push(box(0.045, 0.07, 0.02, o, 0.06, s * (half + 0.01)));
        }
      }
    }
    return mergeGeometries(out);
  };

  // passives first, then chips, then the tall parts, so nothing lands through a neighbour
  const passiveBody = box(0.12, 0.075, 0.1, 0, 0.055, 0);
  const passiveEnds = mergeGeometries([box(0.045, 0.082, 0.106, -0.08, 0.055, 0), box(0.045, 0.082, 0.106, 0.08, 0.055, 0)]);
  passives.forEach((p) =>
    part(p.x, p.y, (g) => {
      place(passiveBody, p.kind === "r" ? mat.plastic : mat.ceramic, g);
      place(passiveEnds, mat.tin, g);
      if (p.vertical) g.rotation.y = Math.PI / 2;
    }),
  );

  const ledBody = box(0.12, 0.05, 0.17, 0, 0.045, 0);
  const ledLens = box(0.09, 0.03, 0.1, 0, 0.082, 0);
  const lensMats = LEDS.map(([x, y]) => {
    const lens = new THREE.MeshStandardMaterial({ color: "#5c7d8c", emissive: "#1fb4ff", emissiveIntensity: 0, roughness: 0.3 });
    part(x, y, (g) => {
      place(ledBody, mat.tin, g);
      place(ledLens, lens, g);
    });
    return lens;
  });

  part(PMIC.x, PMIC.y, (g) => {
    chip(PMIC.w, 0.12, PMIC.h, chipLabel(["PWR"], 256, 256), g);
    place(legs(PMIC.pins, PMIC.pitch, PMIC.reach, PMIC.w / 2, false), mat.tin, g);
  });
  part(INDUCTOR.x, INDUCTOR.y, (g) => {
    place(box(INDUCTOR.size, 0.24, INDUCTOR.size, 0, 0.14, 0), mat.ferrite, g);
    const coil = new THREE.CylinderGeometry(0.17, 0.17, 0.02, 32);
    coil.translate(0, 0.265, 0);
    place(coil, mat.plastic, g);
  });
  part(CRYSTAL.x, CRYSTAL.y, (g) => {
    const can = new THREE.CapsuleGeometry(CRYSTAL.h / 2, CRYSTAL.w - CRYSTAL.h, 6, 20);
    can.rotateZ(Math.PI / 2);
    can.scale(1, 0.7, 1);
    can.translate(0, 0.1, 0);
    place(can, mat.steel, g);
  });
  part(MEM.x, MEM.y, (g) => {
    chip(MEM.w, 0.13, MEM.h, chipLabel(["MEMORY"], 368, 512), g);
    place(legs(MEM.pins, MEM.pitch, MEM.reach, MEM.w / 2, false), mat.tin, g);
  });
  part(MCU.x, MCU.y, (g) => {
    chip(MCU.size, 0.15, MCU.size, chipLabel(["ED", "PROCESSOR"]), g);
    place(legs(MCU.pins, MCU.pitch, MCU.reach, MCU.size / 2, true), mat.tin, g);
  });
  part(RADIO.x, RADIO.y, (g) => {
    place(box(RADIO.w, 0.2, RADIO.h, 0, 0.12, 0), mat.steel, g);
    place(box(RADIO.w - 0.14, 0.012, RADIO.h - 0.14, 0, 0.226, 0), mat.tin, g);
  });
  CAPS.forEach(([x, y]) =>
    part(x, y, (g) => {
      place(box(0.46, 0.05, 0.46, 0, 0.045, 0), mat.plastic, g);
      const can = new THREE.CylinderGeometry(0.21, 0.21, 0.42, 36);
      can.translate(0, 0.28, 0);
      place(can, mat.steel, g);
      const mark = new THREE.CylinderGeometry(0.212, 0.212, 0.36, 12, 1, false, -0.5, 1);
      mark.translate(0, 0.28, 0);
      place(mark, mat.plastic, g);
    }),
  );
  part(USB.x, USB.y, (g) => {
    const s = new THREE.Shape();
    const hw = USB.h / 2, r = 0.13;
    s.absarc(-hw + r, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
    s.absarc(hw - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
    const inner = new THREE.Path();
    inner.absarc(-hw + r, 0, r - 0.028, Math.PI / 2, (Math.PI * 3) / 2, false);
    inner.absarc(hw - r, 0, r - 0.028, -Math.PI / 2, Math.PI / 2, false);
    s.holes.push(inner);
    const shell = new THREE.ExtrudeGeometry(s, { depth: USB.w, bevelEnabled: false, curveSegments: 14 });
    shell.rotateY(Math.PI / 2);
    shell.translate(-USB.w / 2, 0.16, 0);
    place(shell, mat.steel, g);
    place(box(USB.w - 0.1, 0.05, USB.h - 0.24, 0.04, 0.16, 0), mat.plastic, g);
    place(box(0.03, 0.2, USB.h - 0.2, USB.w / 2 - 0.03, 0.16, 0), mat.steel, g);
  });
  part(EDGE.x, EDGE.y, (g) => {
    place(mergeGeometries([box(EDGE.w, 0.1, EDGE.h, 0, 0.08, 0), box(0.08, 0.26, EDGE.h, -0.11, 0.16, 0), box(EDGE.w, 0.26, 0.07, 0, 0.16, -EDGE.h / 2 + 0.035), box(EDGE.w, 0.26, 0.07, 0, 0.16, EDGE.h / 2 - 0.035)]), mat.plastic, g);
    place(mergeGeometries(Array.from({ length: MEM.pins }, (_, i) => box(0.2, 0.03, 0.04, 0.02, 0.19, (i - 2.5) * MEM.pitch))), mat.gold, g);
  });
  part(HEADER.x, HEADER.y, (g) => {
    place(box(HEADER.pins * HEADER.pitch, 0.14, 0.38, 0, 0.1, 0), mat.plastic, g);
    const pins: THREE.BufferGeometry[] = [];
    for (let i = 0; i < HEADER.pins; i++) {
      const x = (i - (HEADER.pins - 1) / 2) * HEADER.pitch;
      pins.push(box(0.045, 0.46, 0.045, x, 0.25, -0.09), box(0.045, 0.46, 0.045, x, 0.25, 0.09));
    }
    place(mergeGeometries(pins), mat.gold, g);
  });
  parts.forEach((p, i) => (p.delay = i / (parts.length - 1)));

  /* --- scroll position to pose --- */
  const drop = (o: THREE.Object3D, y: number, t: number, from = 2.2) => {
    o.visible = t > 0.001;
    o.position.y = y + (1 - t) * from;
  };

  const update = (s: number, time: number) => {
    const press = span(s, 3.45, 3.95);
    const open = GAP * (1 - press);
    const at = { ground: Y.ground + open, prepreg: Y.prepreg + open * 2, copper: Y.copper + open * 2.02 };

    const tCore = span(s, -0.4, 0.55);
    core.position.y = mix(-0.9, 0, tCore);
    drop(ground, at.ground, span(s, 0.85, 1.55));
    drop(prepreg, at.prepreg, span(s, 1.8, 2.25));

    reveal.value = span(s, 2.2, 2.85) * 1.1;
    signal.visible = reveal.value > 0;
    signal.position.y = at.copper;
    padMesh.scale.y = Math.max(0.001, span(s, 2.2, 2.45));

    // holes are plated from the top copper down to the core
    const plate = span(s, 2.9, 3.4);
    viaMesh.visible = plate > 0.001;
    viaMesh.position.y = at.copper + H.copper + 0.012;
    viaMesh.scale.y = Math.max(0.001, plate * (viaMesh.position.y - 0.01));

    drop(mask, Y.mask, span(s, 3.95, 4.4), 1.6);
    silk.visible = s > 4.35;
    silk.position.y = TOP + 0.003;
    silkMat.opacity = span(s, 4.4, 4.75) * 0.92;

    parts.forEach(({ obj, delay }) => {
      const start = 4.9 + delay * 0.62;
      drop(obj, TOP, span(s, start, start + 0.36), 1.7);
    });

    const power = span(s, 5.95, 6.3);
    pulse.visible = power > 0.001;
    pulse.position.y = TOP + 0.005;
    flow.uPower.value = power;
    flow.uTime.value = time;
    lensMats.forEach((l, i) => {
      l.emissiveIntensity = power * (1.1 + 2.4 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.6 - i * 0.7), 3));
    });
  };

  return { group, update };
}
