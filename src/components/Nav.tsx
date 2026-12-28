"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "./Logo";
import { categories } from "@/lib/categories";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          solid || open ? "bg-bg/85 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.4)]" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-muted lg:flex">
            <Link href="/#solutions" className="hover:text-fg transition-colors">Solutions</Link>
            <Link href="/about" className="hover:text-fg transition-colors">About</Link>
            <Link
              href="/#contact"
              className="rounded-full border border-accent/40 bg-accent/10 px-5 py-2 font-medium text-accent transition hover:bg-accent hover:text-bg"
            >
              Contact
            </Link>
          </nav>
          <button
            onClick={() => setOpen((o) => !o)}
            className="relative z-50 flex h-11 w-11 items-center justify-center lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {/* drawn with strokes, not backgrounds, so night-mode browsers keep it visible */}
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-fg" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M0 6H24" className={`origin-center transition-transform ${open ? "translate-y-1.5 rotate-45" : ""}`} style={{ transformBox: "fill-box" }} />
              <path d="M0 12H24" className={`transition-opacity ${open ? "opacity-0" : ""}`} />
              <path d="M0 18H24" className={`origin-center transition-transform ${open ? "-translate-y-1.5 -rotate-45" : ""}`} style={{ transformBox: "fill-box" }} />
            </svg>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-bg/95 px-6 pb-10 pt-24 backdrop-blur-lg"
          >
            <p className="mb-4 text-xs tracking-[0.25em] text-accent uppercase">Solutions</p>
            <ul className="grid grid-cols-1 gap-1">
              {categories.map((c, i) => (
                <motion.li
                  key={c.slug}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * i }}
                >
                  <Link
                    href={`/solutions/${c.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between border-b border-white/5 py-3 text-xl font-medium"
                  >
                    {c.title}
                    <span className="text-xs text-muted">{c.group}</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="mt-8 flex gap-4 text-sm">
              <Link href="/about" onClick={() => setOpen(false)} className="text-muted">About</Link>
              <Link href="/#contact" onClick={() => setOpen(false)} className="text-accent">Contact</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
