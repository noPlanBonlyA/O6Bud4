"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/** Самоиграющая мини-комната: волна, пузыри комментариев, заметка артиста, killfeed */
const BARS = 48;
const DUR = 14; // секунд на цикл
const SCRIPT = [
  { at: 1.2, nick: "tyumen_72", text: "родные, началось" },
  { at: 3.0, nick: "OG Buda", text: "[пример заметки] тут бит меняется", author: true },
  { at: 4.4, nick: "nastya_omsk", text: "СМЕНА БИТА" },
  { at: 6.4, nick: "masha_freerio", text: "звук как на третьей фририо" },
  { at: 8.6, nick: "arsen_krd", text: "строчка года" },
  { at: 10.6, nick: "ты", text: "это оно", mine: true },
];
const KILLS = [
  { at: 5, line: "dima_ekb [9] Трек 03" },
  { at: 9, line: "polina_msk [10] Трек 03" },
  { at: 12, line: "ты [10] Трек 03", mine: true },
];

const wave = Array.from({ length: BARS }, (_, i) => {
  const env = 0.55 + 0.45 * Math.sin((i / BARS) * Math.PI);
  return Math.max(0.15, env * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))));
});

export function MiniListen() {
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setT(((now - start) / 1000) % DUR);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const p = t / DUR;
  const bubbles = SCRIPT.filter((c) => c.at <= t && c.at > t - 3.2);
  const kills = KILLS.filter((k) => k.at <= t).reverse();
  const unlocked = p >= 0.8;

  return (
    <div className="relative border border-line bg-surface p-4 sm:p-6" aria-hidden>
      <div className="absolute right-3 top-3 w-44 space-y-1">
        <AnimatePresence initial={false}>
          {kills.map((k) => (
            <motion.div
              key={k.line}
              layout
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={"px-2 py-0.5 text-right font-mono text-[10px] " + (k.mine ? "border border-signal bg-signal/20 text-white" : "bg-black/50 text-[#9fc6ff]")}
            >
              {k.line}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="relative mt-16 h-28">
        <AnimatePresence>
          {bubbles.map((c, i) => (
            <motion.div
              key={c.text}
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className={
                "absolute max-w-[180px] px-2.5 py-1.5 text-[12px] leading-snug " +
                (c.author ? "bg-signal text-white" : c.mine ? "border border-accent bg-bg" : "border border-line bg-bg")
              }
              style={{ left: `${Math.min(55, (c.at / DUR) * 100)}%`, top: i * 44 }}
            >
              <span className="mb-0.5 flex items-center gap-1 font-mono text-[9px] uppercase opacity-80">
                {c.author && <span className="bg-white px-1 font-bold text-signal">OG</span>}
                {c.nick}
              </span>
              {c.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="flex h-14 items-end gap-[2px]">
        {wave.map((h, i) => (
          <div key={i} className={"flex-1 " + (i / BARS < p ? "bg-accent" : "bg-line")} style={{ height: `${Math.round(h * 1000) / 10}%` }} />
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em]">
        <span className="tabular-nums text-muted">
          {Math.floor((p * 139) / 60)}:{String(Math.floor((p * 139) % 60)).padStart(2, "0")} / 2:19
        </span>
        <span className={unlocked ? "text-accent" : "text-muted"}>{unlocked ? "оценка открыта · 10" : "оценка — после 80%"}</span>
      </div>
    </div>
  );
}
