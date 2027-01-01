import type Lenis from "lenis";

/**
 * One gesture, one step.
 *
 * Pinned sections list the scroll positions worth stopping at in `data-steps`, as progress
 * through the section (0 to 1). While one of them is on screen, a swipe, wheel turn or key press
 * glides to the next stop instead of scrolling by a small amount. The rest of the page scrolls
 * normally.
 */
const STEP_SECONDS = 1.1;
const SWIPE_PX = 14;
/** Part of a glide that must have passed before the next gesture may take over. */
const INTERRUPT_AT = 0.55;
/** Room above the end of the pinned area that counts as already past it (anchor links land here). */
const EXIT_SLACK = 100;

const glide = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Every stop on the page, top to bottom. The last one is where normal scrolling begins. */
function readStops() {
  const stops: number[] = [];
  let exit = 0;
  document.querySelectorAll<HTMLElement>("[data-steps]").forEach((el) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(0, el.offsetHeight - window.innerHeight);
    for (const p of (el.dataset.steps ?? "").split(",")) stops.push(Math.round(top + travel * Number(p)));
    exit = Math.round(top + el.offsetHeight);
  });
  if (stops.length) stops.push(exit);
  return stops;
}

export function startStepScroll(lenis: Lenis) {
  let target: number | null = null; // where the current glide is heading
  let startedAt = 0;
  let endedAt = 0;
  let glideId = 0;
  let touching = false;

  const go = (y: number, duration = STEP_SECONDS) => {
    const id = ++glideId;
    target = y;
    startedAt = performance.now();
    lenis.scrollTo(y, {
      duration,
      easing: glide,
      lock: true,
      force: true,
      onComplete: () => {
        if (id !== glideId) return;
        target = null;
        endedAt = performance.now();
      },
    });
  };

  /** The stop a gesture in direction `dir` leads to, or null when the page should scroll normally. */
  const nextStop = (dir: 1 | -1) => {
    const stops = readStops();
    if (!stops.length) return null;
    const exit = stops[stops.length - 1];
    const y = target ?? window.scrollY;
    if (dir > 0) return y >= exit - EXIT_SLACK ? null : (stops.find((s) => s > y + 4) ?? null);
    return y > exit + 2 ? null : (stops.findLast((s) => s < y - 4) ?? null);
  };

  const gliding = () => target !== null;
  const mayStep = () => !gliding() || performance.now() - startedAt > STEP_SECONDS * 1000 * INTERRUPT_AT;
  const scrollsItself = (t: EventTarget | null) => t instanceof Element && !!t.closest("[data-lenis-prevent]");

  /* ---- touch ---- */
  let startX = 0;
  let startY = 0;
  let mode: "undecided" | "step" | "native" = "undecided";
  let stepped = false;

  const onTouchStart = (e: TouchEvent) => {
    touching = true;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    stepped = false;
    mode = e.touches.length > 1 || scrollsItself(e.target) ? "native" : "undecided";
  };
  const onTouchMove = (e: TouchEvent) => {
    if (e.touches.length > 1) mode = "native";
    if (mode === "native") return;
    const dx = startX - e.touches[0].clientX;
    const dy = startY - e.touches[0].clientY;
    if (mode === "undecided") {
      if (!dx && !dy) return;
      // must be settled on the first move: once the browser starts scrolling it cannot be stopped
      const sideways = Math.abs(dx) > Math.abs(dy) * 1.5;
      const pinned = gliding() || nextStop(dy >= 0 ? 1 : -1) !== null;
      mode = !sideways && pinned && e.cancelable ? "step" : "native";
      if (mode === "native") return;
    }
    if (e.cancelable) e.preventDefault();
    if (stepped || Math.abs(dy) < SWIPE_PX || !mayStep()) return;
    const stop = nextStop(dy > 0 ? 1 : -1);
    stepped = true;
    if (stop !== null) go(stop);
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (e.touches.length) return;
    touching = false;
    queueSettle();
  };

  /* ---- wheel and trackpad ---- */
  let lastWheel = 0;
  let lastSize = 0;
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || scrollsItself(e.target)) return;
    const now = e.timeStamp; // when the input happened, even if the page was busy
    const size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : 1);
    // a trackpad keeps sending shrinking events after the fingers lift; those are not a new gesture
    const fresh = now - lastWheel > 140 || size > lastSize * 1.6 + 8 || (!gliding() && now - endedAt > 500 && size >= 40);
    lastWheel = now;
    lastSize = size;
    const stop = nextStop(e.deltaY > 0 ? 1 : -1);
    if (stop === null && !gliding()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (stop !== null && fresh && mayStep()) go(stop);
  };

  /* ---- keyboard ---- */
  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable='true']")) return;
    const onControl = e.target instanceof Element && !!e.target.closest("a, button");
    let dir: 1 | -1;
    if (e.key === "ArrowDown" || e.key === "PageDown") dir = 1;
    else if (e.key === "ArrowUp" || e.key === "PageUp") dir = -1;
    else if (e.key === " " && !onControl) dir = e.shiftKey ? -1 : 1;
    else return;
    if (document.body.style.overflow === "hidden") return; // the phone menu is open
    const stop = nextStop(dir);
    if (stop === null) return;
    e.preventDefault();
    if (mayStep()) go(stop);
  };

  /* ---- anything else that leaves the page between two stops (momentum, scrollbar, resize) ---- */
  let timer = 0;
  const queueSettle = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, 160);
  };
  const settle = () => {
    if (touching || gliding() || document.body.style.overflow === "hidden") return;
    const stops = readStops();
    const y = window.scrollY;
    if (!stops.length || y <= 0 || y >= stops[stops.length - 1] - EXIT_SLACK) return;
    const near = stops.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
    if (Math.abs(near - y) > 3) go(near, 0.7);
  };

  const active = { passive: false, capture: true } as const;
  window.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
  window.addEventListener("touchmove", onTouchMove, active);
  window.addEventListener("touchend", onTouchEnd, { passive: true });
  window.addEventListener("touchcancel", onTouchEnd, { passive: true });
  window.addEventListener("wheel", onWheel, active);
  window.addEventListener("keydown", onKey);
  window.addEventListener("scroll", queueSettle, { passive: true });
  window.addEventListener("resize", queueSettle);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("touchstart", onTouchStart, { capture: true });
    window.removeEventListener("touchmove", onTouchMove, { capture: true });
    window.removeEventListener("touchend", onTouchEnd);
    window.removeEventListener("touchcancel", onTouchEnd);
    window.removeEventListener("wheel", onWheel, { capture: true });
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("scroll", queueSettle);
    window.removeEventListener("resize", queueSettle);
  };
}
