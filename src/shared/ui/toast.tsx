"use client";
import { AnimatePresence, motion } from "framer-motion";
import { createStore } from "@/shared/lib/store";

export interface Toast {
  id: number;
  title: string;
  sub?: string;
  tone?: "accent" | "plain" | "error";
}

const toasts = createStore<Toast[]>([]);
let seq = 0;

export function toast(t: Omit<Toast, "id">, ms = 2800) {
  const id = ++seq;
  toasts.set((s) => [...s.slice(-3), { ...t, id }]);
  setTimeout(() => toasts.set((s) => s.filter((x) => x.id !== id)), ms);
}

export function Toaster() {
  const list = toasts.use();
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[80] flex w-[min(92vw,380px)] -translate-x-1/2 flex-col gap-2 sm:left-auto sm:right-4 sm:translate-x-0">
      <AnimatePresence initial={false}>
        {list.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            role="status"
            className={
              "pointer-events-auto border px-4 py-3 shadow-2xl " +
              (t.tone === "error"
                ? "border-signal bg-bg text-text"
                : t.tone === "plain"
                  ? "border-line bg-surface text-text"
                  : "border-accent bg-accent text-on-accent")
            }
          >
            <div className="font-unb text-[15px] font-bold uppercase tracking-tight">{t.title}</div>
            {t.sub && <div className="mt-0.5 text-[13px] opacity-80">{t.sub}</div>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
