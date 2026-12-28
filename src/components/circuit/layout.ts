/**
 * Board layout in board units. Origin is the board centre, x runs right, y runs down
 * (y becomes z in the 3D scene). Both the copper and the components read from here, so
 * traces always end on real pads.
 */
export type Pt = [number, number];
export interface Trace { pts: Pt[]; w: number }
export interface Pad { x: number; y: number; w: number; h: number }
export interface Passive { x: number; y: number; vertical: boolean; kind: "r" | "c"; ref: string }

export const BOARD = { w: 6, h: 4.4, r: 0.22 };
export const MOUNTS: Pt[] = [[-2.68, -1.88], [2.68, -1.88], [-2.68, 1.88], [2.68, 1.88]];

export const MCU = { x: -0.2, y: 0, size: 1.2, pins: 12, pitch: 0.088, reach: 0.72 };
export const MEM = { x: 1.65, y: -0.95, w: 0.62, h: 0.86, pins: 6, pitch: 0.13, reach: 0.4 };
export const RADIO = { x: 1.65, y: 0.72, w: 1.0, h: 0.9, pins: 6, pitch: 0.13 };
export const PMIC = { x: -2.05, y: -1.15, w: 0.46, h: 0.5, pins: 4, pitch: 0.12, reach: 0.32 };
export const INDUCTOR = { x: -1.36, y: -1.15, size: 0.46 };
export const USB = { x: -2.72, y: -0.1, w: 0.62, h: 0.78 };
export const EDGE = { x: 2.72, y: -0.95, w: 0.3, h: 1.0 };
export const HEADER = { x: -0.2, y: 1.72, pins: 12, pitch: 0.19 };
export const CAPS: Pt[] = [[-2.3, 1.05], [-1.78, 1.05]];
export const CRYSTAL = { x: -1.5, y: 0.34, w: 0.5, h: 0.24 };
export const LEDS: Pt[] = Array.from({ length: 8 }, (_, i) => [-0.2 + (i - 3.5) * 0.22, -1.9]);

export const traces: Trace[] = [];
export const pads: Pad[] = [];
export const passives: Passive[] = [];
export const vias: Pt[] = [];

/** Runs straight, turns 45 degrees, then runs straight again. */
function route(a: Pt, b: Pt, axis: "x" | "y", stub: number): Pt[] {
  const [i, j] = axis === "x" ? [0, 1] : [1, 0];
  const dir = Math.sign(b[i] - a[i]) || 1;
  const off = b[j] - a[j];
  const at = (main: number, cross: number): Pt => (axis === "x" ? [main, cross] : [cross, main]);
  const start = a[i] + dir * stub;
  return [a, at(start, a[j]), at(start + dir * Math.abs(off), b[j]), b];
}

const pin = (i: number, n: number, pitch: number) => (i - (n - 1) / 2) * pitch;
const add = (pts: Pt[], w = 0.032) => traces.push({ pts, w });

function passive(x: number, y: number, vertical: boolean, kind: "r" | "c") {
  const n = passives.filter((p) => p.kind === kind).length + 1;
  passives.push({ x, y, vertical, kind, ref: `${kind.toUpperCase()}${n}` });
  for (const s of [-1, 1]) {
    pads.push(vertical ? { x, y: y + s * 0.075, w: 0.1, h: 0.07 } : { x: x + s * 0.075, y, w: 0.07, h: 0.1 });
  }
}

/* ---- processor pads ---- */
for (let i = 0; i < MCU.pins; i++) {
  const o = pin(i, MCU.pins, MCU.pitch);
  for (const s of [-1, 1]) {
    pads.push({ x: MCU.x + s * MCU.reach, y: MCU.y + o, w: 0.14, h: 0.05 });
    pads.push({ x: MCU.x + o, y: MCU.y + s * MCU.reach, w: 0.05, h: 0.14 });
  }
}
const mcuPin = (side: "l" | "r" | "t" | "b", i: number): Pt => {
  const o = pin(i, MCU.pins, MCU.pitch);
  if (side === "l") return [MCU.x - MCU.reach, MCU.y + o];
  if (side === "r") return [MCU.x + MCU.reach, MCU.y + o];
  if (side === "t") return [MCU.x + o, MCU.y - MCU.reach];
  return [MCU.x + o, MCU.y + MCU.reach];
};

/* ---- processor to memory, and memory to the edge connector ---- */
for (let i = 0; i < MEM.pins; i++) {
  const y = MEM.y + pin(i, MEM.pins, MEM.pitch);
  pads.push({ x: MEM.x - MEM.reach, y, w: 0.14, h: 0.06 }, { x: MEM.x + MEM.reach, y, w: 0.14, h: 0.06 });
  pads.push({ x: EDGE.x - 0.18, y, w: 0.14, h: 0.06 });
  add(route(mcuPin("r", i), [MEM.x - MEM.reach, y], "x", 0.1));
  add([[MEM.x + MEM.reach, y], [EDGE.x - 0.18, y]]);
}

/* ---- processor to radio, and radio to its antenna ---- */
for (let i = 0; i < RADIO.pins; i++) {
  const y = RADIO.y + pin(i, RADIO.pins, RADIO.pitch);
  pads.push({ x: RADIO.x - RADIO.w / 2 - 0.02, y, w: 0.1, h: 0.06 });
  add(route(mcuPin("r", i + 6), [RADIO.x - RADIO.w / 2 - 0.02, y], "x", 0.1));
}
const antenna: Pt[] = [[RADIO.x + RADIO.w / 2, 0.42], [2.42, 0.42]];
for (let i = 0; i < 8; i++) {
  const y = 0.42 + i * 0.12;
  const x = i % 2 ? 2.42 : 2.82;
  antenna.push([x, y], [x, y + 0.12]);
}
add(antenna, 0.045);

/* ---- processor to header ---- */
for (let i = 0; i < HEADER.pins; i++) {
  const x = HEADER.x + pin(i, HEADER.pins, HEADER.pitch);
  pads.push({ x, y: HEADER.y - 0.09, w: 0.11, h: 0.11 }, { x, y: HEADER.y + 0.09, w: 0.11, h: 0.11 });
  add(route(mcuPin("b", i), [x, HEADER.y - 0.09], "y", 0.12));
}

/* ---- processor to status lights, each through a resistor ---- */
LEDS.forEach(([x, y], i) => {
  passive(x, -1.5, true, "r");
  add(route(mcuPin("t", i + 2), [x, -1.425], "y", 0.12));
  add([[x, -1.575], [x, y + 0.06]]);
  pads.push({ x, y: y + 0.06, w: 0.1, h: 0.07 }, { x, y: y - 0.06, w: 0.1, h: 0.07 });
});

/* ---- USB data, power path, clock ---- */
for (let i = 0; i < 4; i++) {
  const y = USB.y + pin(i, 4, 0.1);
  pads.push({ x: USB.x + 0.36, y, w: 0.14, h: 0.05 });
  add(route([USB.x + 0.36, y], mcuPin("l", i + 3), "x", 0.55));
}
for (let i = 0; i < PMIC.pins; i++) {
  const y = PMIC.y + pin(i, PMIC.pins, PMIC.pitch);
  pads.push({ x: PMIC.x - PMIC.reach, y, w: 0.13, h: 0.06 }, { x: PMIC.x + PMIC.reach, y, w: 0.13, h: 0.06 });
}
add([[USB.x + 0.1, USB.y - 0.42], [USB.x + 0.1, PMIC.y + 0.35], [USB.x + 0.27, PMIC.y + 0.18], [PMIC.x - PMIC.reach, PMIC.y + 0.18]], 0.09);
add([[PMIC.x + PMIC.reach, PMIC.y], [INDUCTOR.x - 0.16, INDUCTOR.y]], 0.11);
add([[INDUCTOR.x + 0.16, INDUCTOR.y], [-1.1, INDUCTOR.y], [-1.02, INDUCTOR.y + 0.08], [-1.02, -0.58], [MCU.x - MCU.reach, -0.484 + 0.18]], 0.06);
pads.push({ x: INDUCTOR.x - 0.16, y: INDUCTOR.y, w: 0.14, h: 0.4 }, { x: INDUCTOR.x + 0.16, y: INDUCTOR.y, w: 0.14, h: 0.4 });
for (let i = 0; i < 2; i++) {
  const x = CRYSTAL.x + (i ? 0.17 : -0.17);
  pads.push({ x, y: CRYSTAL.y, w: 0.12, h: 0.16 });
}
add(route([CRYSTAL.x + 0.17, CRYSTAL.y], mcuPin("l", 8), "x", 0.12));
add([[CRYSTAL.x - 0.17, CRYSTAL.y], [CRYSTAL.x - 0.17, CRYSTAL.y + 0.2], [CRYSTAL.x - 0.09, CRYSTAL.y + 0.28], [-1.2, CRYSTAL.y + 0.28], mcuPin("l", 10)]);
CAPS.forEach(([x, y]) => pads.push({ x, y: y - 0.16, w: 0.12, h: 0.16 }, { x, y: y + 0.16, w: 0.12, h: 0.16 }));
add([[CAPS[0][0], CAPS[0][1] - 0.16], [CAPS[0][0], 0.72], [CAPS[0][0] + 0.08, 0.64], [CAPS[1][0] - 0.08, 0.64], [CAPS[1][0], 0.72], [CAPS[1][0], CAPS[1][1] - 0.16]], 0.09);

/* ---- decoupling parts around the chips ---- */
([[-2.05, -1.62], [-1.36, -1.62], [-1.75, -0.68], [-1.45, -0.68]] as Pt[]).forEach(([x, y]) => passive(x, y, false, "c"));
([[1.3, -1.62], [1.65, -1.62], [2.0, -1.62], [1.3, 1.42], [1.65, 1.42], [2.0, 1.42]] as Pt[]).forEach(([x, y]) => passive(x, y, false, "c"));
([[-1.32, 1.0], [-1.32, 1.35]] as Pt[]).forEach(([x, y]) => passive(x, y, true, "r"));

/* ---- plated holes: a stitched border tied to ground, plus signal holes inside ---- */
const inset = 0.11;
for (let i = 0; i <= 16; i++) {
  const x = -2.4 + i * 0.3;
  vias.push([x, -BOARD.h / 2 + inset], [x, BOARD.h / 2 - inset]);
}
for (let i = 0; i <= 10; i++) {
  const y = -1.5 + i * 0.3;
  vias.push([-BOARD.w / 2 + inset, y], [BOARD.w / 2 - inset, y]);
}
export const signalVias: Pt[] = [[0.92, -1.75], [1.0, -0.1], [1.3, -0.1], [1.6, -0.1], [1.9, -0.1], [2.2, -0.1], [-2.3, 0.45], [-1.95, 0.45], [1.05, 1.75], [1.45, 1.75], [1.85, 1.75], [2.25, 1.75], [-1.75, 1.75], [-2.15, 1.75], [-1.75, -1.9], [-2.1, -1.9], [-1.4, -1.9]];
vias.push(...signalVias);
