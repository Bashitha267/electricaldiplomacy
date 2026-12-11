/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { SceneId } from "@/lib/categories";
import { sceneMap } from "./scenes";

interface Props {
  scene: SceneId;
  color: string;
  className?: string;
  /** optional video from /public/videos; the 3D scene is always the fallback */
  video?: string;
}

/**
 * Mounts a WebGL canvas only while the element is near the viewport.
 * This keeps phones fast and avoids hitting the browser's WebGL-context limit.
 */
export default function SceneCanvas({ scene, color, className = "", video }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [mobile, setMobile] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [videoOk, setVideoOk] = useState(false);

  useEffect(() => {
    setMobile(window.matchMedia("(max-width: 768px)").matches);
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const render = sceneMap[scene];

  return (
    <div ref={wrap} className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#0d1b30_0%,#04070d_70%)]" />
      <div className="circuit-bg absolute inset-0 opacity-40" />
      {visible && !reduced && (
        <Canvas
          dpr={mobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0, 7], fov: mobile ? 55 : 45 }}
          gl={{ antialias: !mobile, powerPreference: "high-performance" }}
          className="!absolute inset-0"
        >
          {render({ color, mobile })}
        </Canvas>
      )}
      {video && visible && !reduced && (
        <video
          src={`/videos/${video}`}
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
