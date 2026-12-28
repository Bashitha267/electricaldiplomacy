import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createBoard } from "./board";

export interface CircuitStage {
  /** Build position, 0 to 7. */
  setTarget: (s: number) => void;
  setActive: (on: boolean) => void;
  dispose: () => void;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const ramp = (s: number, a: number, b: number) => smooth(Math.min(1, Math.max(0, (s - a) / (b - a))));

/** Owns the renderer, lights and camera, and draws only while the section is on screen. */
export function createStage(canvas: HTMLCanvasElement, start: number): CircuitStage {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = window.matchMedia("(max-width: 1023px)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // redrawn only while the build is moving

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight("#fff4e6", 2.6);
  key.position.set(-3.5, 7, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.01;
  const rim = new THREE.DirectionalLight("#5fd4ff", 1.6);
  rim.position.set(5, 2.5, -5);
  scene.add(key, rim);

  const board = createBoard();
  scene.add(board.group);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  let target = start;
  let current = start;
  let active = false;
  let raf = 0;
  let last = 0;
  let time = 0;

  let shadowAt = NaN;
  const draw = () => {
    board.update(current, time);
    if (Math.abs(current - shadowAt) > 0.002 || Number.isNaN(shadowAt)) {
      renderer.shadowMap.needsUpdate = true;
      shadowAt = current;
    }

    // low angle while the layers are apart, higher once there is a finished board to look at
    const closed = ramp(current, 3.4, 4.3);
    const elevation = 0.5 + closed * 0.34;
    const angle = -0.72 + current * 0.085 + (still ? 0 : Math.sin(time * 0.35) * 0.025);
    const lift = 0.78 * ramp(current, 0.9, 2.2) * (1 - closed);
    const fit = Math.max(1, 1.02 / camera.aspect);
    const dist = (15 + 1.5 * ramp(current, 0.9, 2.2) * (1 - closed)) * fit;
    camera.position.set(
      Math.sin(angle) * Math.cos(elevation) * dist,
      lift + Math.sin(elevation) * dist,
      Math.cos(angle) * Math.cos(elevation) * dist,
    );
    camera.lookAt(0, lift, 0);
    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!still) time += dt;
    current = still ? target : current + (target - current) * (1 - Math.exp(-dt * 9));
    draw();
    raf = requestAnimationFrame(loop);
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  return {
    setTarget: (s) => {
      target = s;
    },
    setActive: (on) => {
      if (on === active) return;
      active = on;
      cancelAnimationFrame(raf);
      if (on) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          m.map?.dispose();
          m.dispose();
        }
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
