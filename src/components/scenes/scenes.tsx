/* eslint-disable react-hooks/immutability */
"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneId } from "@/lib/categories";

export interface SceneProps {
  color: string;
  mobile: boolean;
}

/* ---------- helpers ---------- */
function rand(seed: number) {
  // deterministic pseudo-random so SSR/CSR and re-mounts look identical
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function segGeometry(points: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return g;
}

function Lights({ color }: { color: string }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 4, 6]} intensity={60} color={color} />
      <pointLight position={[-5, -2, 4]} intensity={30} color="#2a7bff" />
    </>
  );
}

const glow = (color: string, o = 1) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={o} toneMapped={false} />
);

/* ---------- Orb (Military) ---------- */
function Orb({ color, mobile }: SceneProps) {
  const g = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const targets = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const phi = Math.acos(1 - 2 * rand(i + 1));
        const th = rand(i + 9) * Math.PI * 2;
        return new THREE.Vector3(
          Math.sin(phi) * Math.cos(th),
          Math.cos(phi),
          Math.sin(phi) * Math.sin(th),
        ).multiplyScalar(2.1);
      }),
    [],
  );
  useFrame((s, d) => {
    if (g.current) g.current.rotation.y += d * 0.25;
    if (ring.current) {
      ring.current.rotation.x = Math.PI / 2;
      ring.current.scale.setScalar(1 + ((s.clock.elapsedTime * 0.4) % 1) * 0.6);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 1 - ((s.clock.elapsedTime * 0.4) % 1);
    }
  });
  return (
    <group scale={mobile ? 0.8 : 1}>
      <Lights color={color} />
      <group ref={g}>
        <mesh>
          <icosahedronGeometry args={[2, 3]} />
          <meshBasicMaterial color={color} wireframe transparent opacity={0.35} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.9, 32, 32]} />
          <meshStandardMaterial color="#06101c" roughness={0.6} metalness={0.8} />
        </mesh>
        {targets.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.07, 12, 12]} />
            {glow(i % 3 === 0 ? "#ff4d4d" : color, 2)}
          </mesh>
        ))}
      </group>
      <mesh ref={ring}>
        <ringGeometry args={[2.3, 2.32, 96]} />
        <meshBasicMaterial color={color} transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ---------- Tunnel (Transport) ---------- */
function Tunnel({ color, mobile }: SceneProps) {
  const count = mobile ? 70 : 140;
  const ref = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = rand(i + 3) * Math.PI * 2;
        const r = 2.2 + rand(i + 50) * 2.5;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: -rand(i + 80) * 40, v: 6 + rand(i + 7) * 10 };
      }),
    [count],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, d) => {
    const m = ref.current;
    if (!m) return;
    data.forEach((p, i) => {
      p.z += p.v * d;
      if (p.z > 6) p.z = -40;
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.04, 0.04, 2.4]} />
        <meshBasicMaterial color={color} />
      </instancedMesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, -10]}>
        <planeGeometry args={[14, 60, 14, 30]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.15} />
      </mesh>
    </group>
  );
}

/* ---------- Radar ---------- */
function Radar({ color, mobile }: SceneProps) {
  const sweep = useRef<THREE.Mesh>(null);
  const blips = useRef<THREE.Group>(null);
  const pts = useMemo(
    () => Array.from({ length: 6 }, (_, i) => ({ a: rand(i + 2) * Math.PI * 2, r: 0.8 + rand(i + 20) * 2 })),
    [],
  );
  useFrame((s) => {
    const t = s.clock.elapsedTime * 1.6;
    if (sweep.current) sweep.current.rotation.z = -t;
    blips.current?.children.forEach((c, i) => {
      const a = pts[i].a;
      const diff = (((-t - a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const m = c as THREE.Mesh;
      (m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - diff / 2.5);
    });
  });
  return (
    <group rotation={[mobile ? -0.9 : -1.0, 0, 0]} scale={mobile ? 0.8 : 1}>
      {[1, 2, 3, 3.6].map((r) => (
        <mesh key={r}>
          <ringGeometry args={[r - 0.012, r, 128]} />
          <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <lineSegments
        geometry={segGeometry([-3.6, 0, 0, 3.6, 0, 0, 0, -3.6, 0, 0, 3.6, 0])}
      >
        <lineBasicMaterial color={color} transparent opacity={0.4} />
      </lineSegments>
      <mesh ref={sweep}>
        <circleGeometry args={[3.6, 64, 0, 0.9]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
      <group ref={blips}>
        {pts.map((p, i) => (
          <mesh key={i} position={[Math.cos(p.a) * p.r, Math.sin(p.a) * p.r, 0.02]}>
            <circleGeometry args={[0.1, 16]} />
            <meshBasicMaterial color="#d9ffe8" transparent />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------- Drone ---------- */
function Rotor({ speed }: { speed: number }) {
  const r = useRef<THREE.Mesh>(null);
  useFrame((_, d) => {
    if (r.current) r.current.rotation.y += d * speed;
  });
  return (
    <mesh ref={r} position={[0, 0.12, 0]}>
      <boxGeometry args={[1.5, 0.02, 0.12]} />
      <meshStandardMaterial color="#cfe8ff" transparent opacity={0.8} />
    </mesh>
  );
}
function Drone({ color }: SceneProps) {
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!g.current) return;
    const t = s.clock.elapsedTime;
    g.current.position.y = Math.sin(t * 1.5) * 0.15;
    g.current.rotation.y = t * 0.35;
    g.current.rotation.x = 0.35 + Math.sin(t) * 0.05;
  });
  const arms: [number, number][] = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  return (
    <group>
      <Lights color={color} />
      <group ref={g} scale={1.2}>
        <mesh>
          <boxGeometry args={[0.9, 0.22, 0.9]} />
          <meshStandardMaterial color="#10192b" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.18, 0.2]}>
          <sphereGeometry args={[0.16, 16, 16]} />
          {glow(color, 1.5)}
        </mesh>
        {arms.map(([x, z], i) => (
          <group key={i} position={[x * 0.95, 0, z * 0.95]}>
            <mesh position={[-x * 0.47, 0, -z * 0.47]} rotation={[0, Math.atan2(x, z) + Math.PI / 2 + (x * z > 0 ? 0 : Math.PI), 0]}>
              <boxGeometry args={[1.3, 0.07, 0.08]} />
              <meshStandardMaterial color="#1a2745" metalness={0.8} roughness={0.4} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.1, 0.1, 0.2, 16]} />
              <meshStandardMaterial color="#222f4d" metalness={0.9} roughness={0.3} />
            </mesh>
            <Rotor speed={i % 2 ? 40 : -40} />
          </group>
        ))}
      </group>
    </group>
  );
}

/* ---------- Particles: gas + fire ---------- */
function Particles({ color, mobile, rise, spread }: SceneProps & { rise: boolean; spread: number }) {
  const n = mobile ? 500 : 1200;
  const ref = useRef<THREE.Points>(null);
  const data = useMemo(() => {
    const pos = new Float32Array(n * 3);
    const vel = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (rand(i) - 0.5) * spread;
      pos[i * 3 + 1] = (rand(i + 100) - 0.5) * 6;
      pos[i * 3 + 2] = (rand(i + 200) - 0.5) * spread;
      vel[i] = 0.3 + rand(i + 300) * 0.9;
    }
    return { pos, vel };
  }, [n, spread]);
  useFrame((s, d) => {
    const p = ref.current;
    if (!p) return;
    const a = p.geometry.attributes.position as THREE.BufferAttribute;
    const t = s.clock.elapsedTime;
    for (let i = 0; i < n; i++) {
      let y = a.getY(i) + data.vel[i] * d * (rise ? 1.4 : 0.5);
      if (y > 3) y = -3;
      a.setY(i, y);
      const sway = Math.sin(t * 0.8 + i) * 0.002;
      a.setX(i, a.getX(i) * (rise ? 1 - (y + 3) * 0.0008 : 1) + sway);
    }
    a.needsUpdate = true;
    p.rotation.y += d * 0.05;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={rise ? 0.07 : 0.05}
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
function Gas(p: SceneProps) {
  return (
    <group>
      <Particles {...p} rise={false} spread={7} />
      <mesh position={[0, -2.2, 0]}>
        <cylinderGeometry args={[0.45, 0.55, 0.5, 32]} />
        <meshStandardMaterial color="#10192b" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, -1.9, 0]}>
        <torusGeometry args={[0.46, 0.03, 8, 48]} />
        <meshBasicMaterial color={p.color} />
      </mesh>
    </group>
  );
}
function Fire(p: SceneProps) {
  return (
    <group position={[0, -0.3, 0]}>
      <Particles {...p} rise spread={2.2} />
      <Particles {...p} color="#ffd24a" rise spread={1.2} />
    </group>
  );
}

/* ---------- Pulse (Healthcare): ECG + DNA helix ---------- */
function Pulse({ color, mobile }: SceneProps) {
  const N = 120;
  const line = useRef<THREE.Line>(null);
  const helix = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    return g;
  }, []);
  const ecg = (x: number) => {
    const m = ((x % 4) + 4) % 4;
    if (m < 0.2) return Math.sin((m / 0.2) * Math.PI) * 0.15;
    if (m > 1.0 && m < 1.1) return -0.25 * Math.sin(((m - 1.0) / 0.1) * Math.PI);
    if (m >= 1.1 && m < 1.25) return 1.6 * Math.sin(((m - 1.1) / 0.15) * Math.PI);
    if (m >= 1.25 && m < 1.4) return -0.4 * Math.sin(((m - 1.25) / 0.15) * Math.PI);
    if (m > 2.0 && m < 2.5) return Math.sin(((m - 2.0) / 0.5) * Math.PI) * 0.3;
    return 0;
  };
  useFrame((s, d) => {
    const t = s.clock.elapsedTime * 1.5;
    const a = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < N; i++) {
      const x = (i / (N - 1)) * 8 - 4;
      a.setXYZ(i, x, ecg(x * 0.9 + t) , 0);
    }
    a.needsUpdate = true;
    if (helix.current) helix.current.rotation.y += d * 0.6;
  });
  const lineObj = useMemo(
    () => new THREE.Line(geo, new THREE.LineBasicMaterial({ color })),
    [geo, color],
  );
  const beads = useMemo(() => Array.from({ length: 22 }, (_, i) => i), []);
  return (
    <group position={[0, mobile ? 0.2 : 0, 0]}>
      <Lights color={color} />
      <primitive object={lineObj} ref={line} position={[0, mobile ? 1.4 : 0.2, 0]} scale={mobile ? 0.55 : 1} />
      <group ref={helix} position={[0, mobile ? -1.2 : -1.3, 0]} scale={mobile ? 0.5 : 0.6} rotation={[0, 0, Math.PI / 2]}>
        {beads.map((i) => {
          const y = (i - 11) * 0.35;
          const a = i * 0.5;
          return (
            <group key={i}>
              <mesh position={[Math.cos(a) * 0.9, y, Math.sin(a) * 0.9]}>
                <sphereGeometry args={[0.1, 12, 12]} />
                {glow(color, 1.5)}
              </mesh>
              <mesh position={[-Math.cos(a) * 0.9, y, -Math.sin(a) * 0.9]}>
                <sphereGeometry args={[0.1, 12, 12]} />
                {glow("#5fd4ff", 1.5)}
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/* ---------- Sonar (Fishing) ---------- */
function Sonar({ color, mobile }: SceneProps) {
  const rings = useRef<THREE.Group>(null);
  const fish = useMemo(
    () => Array.from({ length: 9 }, (_, i) => ({ x: (rand(i + 4) - 0.5) * 6, y: -0.5 - rand(i + 40) * 2.5, s: 0.15 + rand(i + 9) * 0.2 })),
    [],
  );
  useFrame((s) => {
    const t = s.clock.elapsedTime * 0.35;
    rings.current?.children.forEach((c, i) => {
      const k = (t + i / 4) % 1;
      c.scale.setScalar(0.2 + k * 5);
      ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.8;
    });
  });
  return (
    <group scale={mobile ? 0.75 : 1} position={[0, 0.3, 0]}>
      <group ref={rings} position={[0, 1.2, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i}>
            <torusGeometry args={[1, 0.012, 8, 128]} />
            <meshBasicMaterial color={color} transparent />
          </mesh>
        ))}
      </group>
      {fish.map((f, i) => (
        <mesh key={i} position={[f.x, f.y, 0]} scale={[f.s * 3, f.s, f.s]}>
          <sphereGeometry args={[0.5, 12, 12]} />
          <meshBasicMaterial color="#d9fffb" />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2.2, 0, 0]} position={[0, -3, -1]}>
        <planeGeometry args={[14, 8, 28, 16]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

/* ---------- Power: moving waveforms ---------- */
function Power({ color, mobile }: SceneProps) {
  const N = 160;
  const phases = [0, 1.2, 2.4];
  const geos = useMemo(
    () =>
      phases.map(() => {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
        return g;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const objs = useMemo(
    () =>
      geos.map(
        (g, i) =>
          new THREE.Line(g, new THREE.LineBasicMaterial({ color: ["#ffd24a", "#ff8a3d", "#fff2b0"][i] })),
      ),
    [geos],
  );
  const node = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    geos.forEach((g, k) => {
      const a = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < N; i++) {
        const x = (i / (N - 1)) * 9 - 4.5;
        const sq = Math.sign(Math.sin(x * 2 + t * 2 + phases[k])) * 0.6;
        const sn = Math.sin(x * 2 + t * 2 + phases[k]) * 0.9;
        a.setXYZ(i, x, (k === 1 ? sq : sn) + (k - 1) * 1.0, 0);
      }
      a.needsUpdate = true;
    });
    if (node.current) node.current.position.x = Math.sin(t) * 3.5;
  });
  return (
    <group scale={mobile ? 0.65 : 1}>
      {objs.map((o, i) => (
        <primitive key={i} object={o} />
      ))}
      <mesh ref={node}>
        <sphereGeometry args={[0.14, 16, 16]} />
        {glow(color, 3)}
      </mesh>
    </group>
  );
}

/* ---------- Battery (BMS): exploding pack ---------- */
function Battery({ color, mobile }: SceneProps) {
  const cells = useRef<THREE.Group>(null);
  const g = useRef<THREE.Group>(null);
  const layout = useMemo(() => {
    const out: [number, number][] = [];
    for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) out.push([x - 1.5, z - 1]);
    return out;
  }, []);
  useFrame((s, d) => {
    const k = (Math.sin(s.clock.elapsedTime * 0.8) + 1) / 2; // 0 packed → 1 exploded
    cells.current?.children.forEach((c, i) => {
      const [x, z] = layout[i];
      c.position.set(x * (0.62 + k * 0.7), k * (i % 3 - 1) * 0.5, z * (0.62 + k * 0.7));
    });
    if (g.current) g.current.rotation.y += d * 0.3;
  });
  return (
    <group scale={mobile ? 0.7 : 1}>
      <Lights color={color} />
      <group ref={g} rotation={[0.5, 0, 0]}>
        <group ref={cells}>
          {layout.map((_, i) => (
            <group key={i}>
              <mesh>
                <cylinderGeometry args={[0.28, 0.28, 1.3, 24]} />
                <meshStandardMaterial color="#10192b" metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.285, 0.285, 0.12, 24]} />
                {glow(color, 1.4)}
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

/* ---------- LED panel ---------- */
function Led({ mobile }: SceneProps) {
  const bars = useRef<THREE.Group>(null);
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    bars.current?.children.forEach((c, i) => {
      const m = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
      m.color.setHSL((t * 0.08 + i * 0.09) % 1, 0.85, 0.6);
      m.emissive.copy(m.color);
    });
    if (g.current) g.current.rotation.y = Math.sin(t * 0.4) * 0.5;
  });
  return (
    <group ref={g} scale={mobile ? 0.8 : 1}>
      <pointLight position={[0, 0, 4]} intensity={30} color="#c58bff" />
      <group ref={bars}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[(i - 3.5) * 0.45, 0, 0]}>
            <boxGeometry args={[0.4, 3, 0.2]} />
            <meshStandardMaterial emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0, -0.15]}>
        <boxGeometry args={[3.9, 3.3, 0.1]} />
        <meshStandardMaterial color="#080d16" />
      </mesh>
      <mesh position={[0, -2.6, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 2.2, 8]} />
        <meshStandardMaterial color="#222" metalness={1} roughness={0.3} />
      </mesh>
    </group>
  );
}

/* ---------- Water ---------- */
function Water({ color, mobile }: SceneProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const seg = mobile ? 28 : 56;
  useFrame((s) => {
    const m = mesh.current;
    if (!m) return;
    const a = m.geometry.attributes.position as THREE.BufferAttribute;
    const t = s.clock.elapsedTime;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i);
      const y = a.getY(i);
      a.setZ(i, Math.sin(x * 0.9 + t * 1.2) * 0.25 + Math.cos(y * 1.1 + t) * 0.2);
    }
    a.needsUpdate = true;
  });
  return (
    <group>
      <mesh ref={mesh} rotation={[-1.1, 0, 0]} position={[0, -0.6, 0]}>
        <planeGeometry args={[14, 9, seg, seg]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.4} />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <boxGeometry args={[1.2, 0.8, 0.3]} />
        <meshStandardMaterial color="#e8eef7" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.4, 0.16]}>
        <planeGeometry args={[0.9, 0.5]} />
        {glow(color, 1.2)}
      </mesh>
      <ambientLight intensity={0.7} />
      <pointLight position={[2, 3, 4]} intensity={40} color={color} />
    </group>
  );
}

/* ---------- PCB (Reverse engineering) ---------- */
function Pcb({ color, mobile }: SceneProps) {
  const scan = useRef<THREE.Mesh>(null);
  const g = useRef<THREE.Group>(null);
  const traces = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < 70; i++) {
      const x = (rand(i + 1) - 0.5) * 6;
      const z = (rand(i + 90) - 0.5) * 4;
      const len = 0.4 + rand(i + 33) * 1.2;
      if (i % 2) pts.push(x, 0.03, z, x + len, 0.03, z, x + len, 0.03, z, x + len, 0.03, z + len * 0.5);
      else pts.push(x, 0.03, z, x, 0.03, z + len, x, 0.03, z + len, x + len * 0.5, 0.03, z + len);
    }
    return segGeometry(pts);
  }, []);
  const chips = useMemo(
    () => Array.from({ length: 6 }, (_, i) => ({ x: (rand(i + 5) - 0.5) * 5, z: (rand(i + 15) - 0.5) * 3, s: 0.35 + rand(i + 25) * 0.5 })),
    [],
  );
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (scan.current) scan.current.position.x = Math.sin(t * 0.9) * 3.2;
    if (g.current) g.current.rotation.y = Math.sin(t * 0.2) * 0.4;
  });
  return (
    <group rotation={[0.9, 0, 0]} scale={mobile ? 0.7 : 1}>
      <Lights color={color} />
      <group ref={g}>
        <mesh>
          <boxGeometry args={[7, 0.1, 4.6]} />
          <meshStandardMaterial color="#082a22" metalness={0.5} roughness={0.5} />
        </mesh>
        <lineSegments geometry={traces}>
          <lineBasicMaterial color={color} />
        </lineSegments>
        {chips.map((c, i) => (
          <mesh key={i} position={[c.x, 0.2, c.z]}>
            <boxGeometry args={[c.s * 1.4, 0.18, c.s]} />
            <meshStandardMaterial color="#0a0f1a" metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
        <mesh ref={scan} position={[0, 0.3, 0]}>
          <boxGeometry args={[0.04, 0.5, 4.8]} />
          {glow(color, 3)}
        </mesh>
      </group>
    </group>
  );
}

/* ---------- Phone ---------- */
function Phone({ color, mobile }: SceneProps) {
  const g = useRef<THREE.Group>(null);
  const cards = useRef<THREE.Group>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (g.current) {
      g.current.rotation.y = Math.sin(t * 0.5) * 0.5;
      g.current.position.y = Math.sin(t) * 0.1;
    }
    cards.current?.children.forEach((c, i) => {
      const a = t * 0.6 + (i / 4) * Math.PI * 2;
      c.position.set(Math.cos(a) * 2.2, Math.sin(t + i) * 0.4 + (i - 1.5) * 0.5, Math.sin(a) * 1.2);
      c.lookAt(0, c.position.y, 6);
    });
  });
  return (
    <group scale={mobile ? 0.75 : 1}>
      <Lights color={color} />
      <group ref={g}>
        <mesh>
          <boxGeometry args={[1.5, 3, 0.15]} />
          <meshStandardMaterial color="#0b1424" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.081]}>
          <planeGeometry args={[1.35, 2.8]} />
          {glow("#0d2a52", 0.8)}
        </mesh>
        {[0.8, 0.2, -0.4].map((y, i) => (
          <mesh key={i} position={[0, y, 0.09]}>
            <planeGeometry args={[1.1, 0.4]} />
            {glow(i === 0 ? color : "#1f4c8f", 1.1)}
          </mesh>
        ))}
      </group>
      <group ref={cards}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i}>
            <planeGeometry args={[0.9, 0.5]} />
            <meshBasicMaterial color={color} transparent opacity={0.35} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------- registry ---------- */
export const sceneMap: Record<SceneId, (p: SceneProps) => React.ReactElement> = {
  orb: (p) => <Orb {...p} />,
  tunnel: (p) => <Tunnel {...p} />,
  radar: (p) => <Radar {...p} />,
  drone: (p) => <Drone {...p} />,
  gas: (p) => <Gas {...p} />,
  fire: (p) => <Fire {...p} />,
  pulse: (p) => <Pulse {...p} />,
  sonar: (p) => <Sonar {...p} />,
  power: (p) => <Power {...p} />,
  battery: (p) => <Battery {...p} />,
  led: (p) => <Led {...p} />,
  water: (p) => <Water {...p} />,
  pcb: (p) => <Pcb {...p} />,
  phone: (p) => <Phone {...p} />,
};
