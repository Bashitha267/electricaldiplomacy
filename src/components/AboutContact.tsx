"use client";

import { useState, FormEvent } from "react";
import { motion } from "framer-motion";
import { categories } from "@/lib/categories";

export function About() {
  return (
    <section id="about" className="relative mx-auto max-w-7xl scroll-mt-16 border-t border-white/5 px-4 py-24 sm:px-6 sm:py-32">
      <div className="grid items-start gap-12 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <p className="text-xs font-medium tracking-[0.3em] text-accent uppercase">About us</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
            Electronics that <span className="text-accent">connect</span> people, machines and ideas.
          </h2>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="space-y-5 text-muted"
        >
          <p className="text-base leading-relaxed sm:text-lg">
            Electronic Diplomacy designs and supplies electronics across defense, safety, transport, healthcare, energy, marine and water.
            From radar and drones to battery management and smart lighting, we turn complex hardware into dependable systems.
          </p>
          <p className="text-base leading-relaxed">
            We also reverse-engineer legacy boards and build the mobile apps that control modern smart hardware.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-4">
            {[
              ["14", "Fields"],
              ["24/7", "Support"],
              ["100%", "Engineered"],
            ].map(([n, l]) => (
              <div key={l} className="glass rounded-2xl p-4 text-center transition-colors hover:border-accent/40">
                <div className="text-2xl font-semibold text-fg sm:text-3xl">{n}</div>
                <div className="mt-1 text-[11px] tracking-widest text-muted uppercase">{l}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function Contact() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <section id="contact" className="relative scroll-mt-16 overflow-hidden border-t border-white/5 px-4 py-24 sm:px-6 sm:py-32">
      <div className="circuit-bg absolute inset-0 opacity-35" />
      <div className="relative mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium tracking-[0.3em] text-accent uppercase">Contact</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
          Let&apos;s connect <span className="text-accent">possibilities</span>.
        </h2>
        <p className="mt-4 text-muted">Tell us what you are building and we will get back to you.</p>

        {submitted ? (
          <div className="glass mt-10 rounded-3xl p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-xl text-accent">
              ✓
            </div>
            <h3 className="mt-4 text-xl font-semibold text-fg">Message received</h3>
            <p className="mt-2 text-sm text-muted">
              Thank you for reaching out. Our engineering team will review your inquiry and respond shortly.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-6 rounded-full border border-accent/40 bg-accent/10 px-5 py-2 text-xs font-medium text-accent transition hover:bg-accent hover:text-bg"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="glass mt-10 grid gap-4 rounded-3xl p-6 text-left sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                name="name"
                required
                placeholder="Your name"
                className="h-12 rounded-xl border border-white/10 bg-bg/70 px-4 text-sm text-fg placeholder:text-muted/70 outline-none transition focus:border-accent"
              />
              <input
                name="email"
                type="email"
                required
                placeholder="Email"
                className="h-12 rounded-xl border border-white/10 bg-bg/70 px-4 text-sm text-fg placeholder:text-muted/70 outline-none transition focus:border-accent"
              />
            </div>
            <select
              name="field"
              defaultValue=""
              className="h-12 w-full min-w-0 rounded-xl border border-white/10 bg-bg/70 px-4 text-sm text-fg outline-none transition focus:border-accent"
            >
              <option value="" className="bg-bg text-muted">
                Select electronics field (optional)
              </option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug} className="bg-bg text-fg">
                  {c.title}
                </option>
              ))}
            </select>
            <textarea
              name="message"
              required
              rows={4}
              placeholder="How can we help?"
              className="rounded-xl border border-white/10 bg-bg/70 px-4 py-3 text-sm text-fg placeholder:text-muted/70 outline-none transition focus:border-accent"
            />
            <button
              type="submit"
              className="h-12 cursor-pointer rounded-xl bg-accent text-sm font-semibold text-bg transition hover:brightness-110"
            >
              Send message
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/5 px-4 py-8 text-center text-xs text-muted sm:px-6">
      © {new Date().getFullYear()} Electronic Diplomacy · Connecting Possibilities
    </footer>
  );
}
