"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, MotionConfig, type Variants } from "framer-motion";
import Logo from "./Logo";

const items = [
  { label: "Home", href: "/", owns: (path: string) => path === "/" },
  { label: "Services", href: "/#solutions", owns: (path: string) => path.startsWith("/solutions") },
  { label: "About", href: "/about", owns: (path: string) => path.startsWith("/about") },
  { label: "Contact", href: "/#contact", owns: () => false },
];

const ease = [0.22, 1, 0.36, 1] as const;

/* the circuit trace beside the menu items: one rail with a 45 degree branch to each item */
const ROW = 80;
const RAIL = 6;
const NODE = 26;
const nodeY = (i: number) => i * ROW + ROW / 2;
const railPath = `M${RAIL} 0V${nodeY(items.length - 1) - (NODE - RAIL)}`;
const branchPath = (i: number) => `M${RAIL} ${nodeY(i) - (NODE - RAIL)}L${NODE} ${nodeY(i)}`;

const word: Variants = {
  hide: { y: "110%" },
  show: (i: number) => ({ y: "0%", transition: { delay: 0.22 + i * 0.08, duration: 0.7, ease } }),
};

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const path = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        button.current?.focus();
      }
      if (e.key !== "Tab" || !button.current || !panel.current) return;
      // keep keyboard focus inside the open menu
      const stops = [button.current, ...panel.current.querySelectorAll<HTMLElement>("a")];
      const at = stops.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      stops[(at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", close);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", close);
    };
  }, [open, close]);

  return (
    <MotionConfig reducedMotion="user">
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          solid && !open ? "border-white/10 bg-bg/95 lg:bg-bg/85 lg:backdrop-blur-xl" : "border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo className={`transition-opacity duration-300 ${open ? "pointer-events-none opacity-0" : ""}`} />
          <nav className="hidden items-center gap-8 text-sm lg:flex" aria-label="Main">
            {items.slice(0, -1).map((it) => {
              const active = it.owns(path);
              return (
                <Link
                  key={it.label}
                  href={it.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative py-2 transition-colors ${active ? "text-fg" : "text-muted hover:text-fg"}`}
                >
                  {it.label}
                  <span
                    className={`absolute inset-x-0 bottom-0.5 h-px origin-left bg-accent transition-transform duration-300 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
            <Link
              href="/#contact"
              className="rounded-full border border-accent/40 bg-accent/10 px-5 py-2 font-medium text-accent transition hover:bg-accent hover:text-bg"
            >
              Contact
            </Link>
          </nav>
          <button
            ref={button}
            onClick={() => setOpen((o) => !o)}
            className="flex h-11 w-11 items-center justify-center lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
          >
            {/* drawn with strokes, not backgrounds, so night-mode browsers keep it visible */}
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-fg" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <motion.path initial={false} animate={{ d: open ? "M5 5L19 19" : "M1 7L23 7" }} transition={{ duration: 0.35, ease }} />
              <motion.path initial={false} animate={{ d: open ? "M5 19L19 5" : "M9 17L23 17" }} transition={{ duration: 0.35, ease }} />
            </svg>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            data-lenis-prevent
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 touch-none bg-black/70 lg:hidden"
            aria-hidden
          />
        )}
        {open && (
          <motion.div
            key="panel"
            ref={panel}
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-lenis-prevent
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%", transition: { duration: 0.32, ease: [0.5, 0, 0.75, 0] } }}
            transition={{ duration: 0.55, ease }}
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 0.7 }}
            onDragEnd={(_, info) => (info.offset.x > 80 || info.velocity.x > 500) && close()}
            className="fixed inset-y-0 right-0 z-40 flex w-[84vw] max-w-sm flex-col overflow-y-auto overflow-x-hidden rounded-l-[2rem] border-l border-accent/20 bg-bg2 px-7 pb-8 pt-24 lg:hidden"
          >
            <nav aria-label="Main" className="relative my-auto">
              <svg
                width={NODE + 8}
                height={ROW * items.length}
                className="absolute left-0 top-0 overflow-visible text-accent"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden
              >
                <motion.path d={railPath} strokeOpacity={0.45} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.15, duration: 0.7, ease }} />
                {items.map((it, i) => (
                  <g key={it.label}>
                    <motion.path d={branchPath(i)} strokeOpacity={0.45} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.25 + i * 0.1, duration: 0.3 }} />
                    <motion.circle
                      cx={NODE}
                      cy={nodeY(i)}
                      r={5}
                      fill={it.owns(path) ? "currentColor" : "var(--bg-2)"}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.1, type: "spring", stiffness: 420, damping: 18 }}
                    />
                  </g>
                ))}
                {/* current running down the rail */}
                <motion.circle
                  cx={RAIL}
                  r={2.5}
                  fill="currentColor"
                  stroke="none"
                  initial={{ cy: 0, opacity: 0 }}
                  animate={{ cy: nodeY(items.length - 1) - (NODE - RAIL), opacity: [0, 1, 1, 0] }}
                  transition={{ delay: 1, duration: 2, repeat: Infinity, repeatDelay: 0.8, ease: "linear" }}
                />
              </svg>
              <ul className="pl-12">
                {items.map((it, i) => {
                  const active = it.owns(path);
                  return (
                    <li key={it.label} style={{ height: ROW }}>
                      <Link
                        href={it.href}
                        onClick={close}
                        draggable={false}
                        aria-current={active ? "page" : undefined}
                        className={`flex h-full items-center font-display text-4xl font-semibold tracking-tight transition-colors active:text-accent ${
                          active ? "text-accent" : "text-fg"
                        }`}
                      >
                        <span className="block overflow-hidden py-1">
                          <motion.span className="block" custom={i} variants={word} initial="hide" animate="show">
                            {it.label}
                          </motion.span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="mt-8 text-sm text-muted"
            >
              Connecting Possibilities
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
