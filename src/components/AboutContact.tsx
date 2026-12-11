"use client";

import { motion } from "framer-motion";

export function About() {
  return (
    <section id="about" className="relative mx-auto max-w-7xl scroll-mt-16 px-4 py-24 sm:px-6 sm:py-32">
      <div className="grid gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          <p className="text-xs tracking-[0.3em] text-accent uppercase">About us</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
            Electronics that <span className="text-gradient">connect</span> people, machines and ideas.
          </h2>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="space-y-5 text-muted"
        >
          <p>
            Electronic Diplomacy designs and supplies electronics across defense, safety, transport, healthcare, energy, marine and water.
            From radar and drones to battery management and smart lighting, we turn complex hardware into dependable systems.
          </p>
          <p>
            We also reverse-engineer legacy boards and build the mobile apps that control modern smart hardware.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-4">
            {[["14", "Fields"], ["24/7", "Support"], ["100%", "Engineered"]].map(([n, l]) => (
              <div key={l} className="glass rounded-2xl p-4 text-center">
                <div className="text-2xl font-semibold text-fg sm:text-3xl">{n}</div>
                <div className="mt-1 text-[11px] tracking-widest uppercase">{l}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-16 overflow-hidden px-4 py-24 sm:px-6 sm:py-32">
      <div className="circuit-bg absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-3xl text-center">
        <p className="text-xs tracking-[0.3em] text-accent uppercase">Contact</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
          Let&apos;s connect <span className="text-gradient">possibilities</span>.
        </h2>
        <p className="mt-4 text-muted">Tell us what you are building and we will get back to you.</p>
        <form
          className="mt-10 grid gap-3 text-left"
          action="mailto:info@electronicdiplomacy.example"
          method="post"
          encType="text/plain"
        >
          <input name="name" required placeholder="Your name" className="glass h-12 rounded-xl px-4 outline-none focus:border-accent" />
          <input name="email" type="email" required placeholder="Email" className="glass h-12 rounded-xl px-4 outline-none focus:border-accent" />
          <textarea name="message" required rows={4} placeholder="How can we help?" className="glass rounded-xl px-4 py-3 outline-none focus:border-accent" />
          <button className="h-12 rounded-xl bg-accent font-semibold text-bg transition hover:brightness-110">Send message</button>
        </form>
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
