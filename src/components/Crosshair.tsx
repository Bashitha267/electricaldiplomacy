"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, [role='button'], summary, label, select";
const TEXT_FIELD = "input, textarea, [contenteditable='true']";

/**
 * Crosshair pointer for mouse users. Touch devices never see it, and text fields keep the
 * normal text cursor. The system cursor is only hidden once the crosshair is following the
 * mouse, so there is always a pointer on screen.
 */
export default function Crosshair() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const html = document.documentElement;

    const inspect = (target: EventTarget | null) => {
      const t = target instanceof Element ? target : null;
      const typing = !!t?.closest(TEXT_FIELD);
      html.classList.toggle("crosshair-on", !typing);
      el.dataset.visible = String(!typing);
      el.dataset.lock = String(!!t?.closest(INTERACTIVE));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return hide();
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      inspect(e.target);
    };
    const hide = () => {
      html.classList.remove("crosshair-on");
      el.dataset.visible = "false";
    };
    const down = () => (el.dataset.down = "true");
    const up = () => (el.dataset.down = "false");

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    html.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      html.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return (
    <div ref={root} className="crosshair" data-visible="false" aria-hidden>
      <svg viewBox="-24 -24 48 48" width="48" height="48" fill="none">
        <g className="crosshair-ring">
          <circle r="11" />
        </g>
        <path className="crosshair-arm" d="M0 -20V-6M0 6V20M-20 0H-6M6 0H20" />
        <circle className="crosshair-dot" r="1.6" />
      </svg>
    </div>
  );
}
