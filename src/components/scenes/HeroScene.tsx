/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sceneMap } from "./scenes";

function Core() {
  const g = useRef<THREE.Group>(null);
  useFrame((s, d) => {
    if (!g.current) return;
    g.current.rotation.y += d * 0.15;
    g.current.rotation.x = Math.sin(s.clock.elapsedTime * 0.3) * 0.2;
  });
  return (
    <group ref={g} position={[0, 0, -3]}>
      <mesh>
        <icosahedronGeometry args={[2.4, 2]} />
        <meshBasicMaterial color="#5fd4ff" wireframe transparent opacity={0.25} />
      </mesh>
      <mesh>
        <octahedronGeometry args={[1.2, 0]} />
        <meshBasicMaterial color="#2a7bff" wireframe transparent opacity={0.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[3.2, 0.012, 8, 160]} />
        <meshBasicMaterial color="#5fd4ff" />
      </mesh>
    </group>
  );
}

/** Full-screen hero "video": plays /videos/hero.mp4 if present, otherwise a live 3D scene. */
export default function HeroScene() {
  const [mobile, setMobile] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [videoOk, setVideoOk] = useState(false);
  useEffect(() => {
    setMobile(window.matchMedia("(max-width: 768px)").matches);
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#0f2140_0%,#04070d_70%)]" />
      <div className="circuit-bg absolute inset-0 opacity-50" />
      {!reduced && (
        <Canvas dpr={mobile ? [1, 1.5] : [1, 2]} camera={{ position: [0, 0, 7], fov: 55 }} className="!absolute inset-0">
          <Core />
          {sceneMap.tunnel({ color: "#5fd4ff", mobile })}
        </Canvas>
      )}
      {!reduced && (
        <video
          src="/videos/hero.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onCanPlay={() => setVideoOk(true)}
          onError={() => setVideoOk(false)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${videoOk ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
