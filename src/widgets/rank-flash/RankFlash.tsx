"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { clearRankUp, session } from "@/entities/session/model";

export function RankFlash() {
  const rankUp = session.use((s) => s.rankUp);
  useEffect(() => {
    if (!rankUp) return;
    const t = setTimeout(clearRankUp, 2600);
    return () => clearTimeout(t);
  }, [rankUp]);
  return (
    <AnimatePresence>
      {rankUp && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[95] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div className="absolute inset-0 bg-accent" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 0.9 }} />
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative text-center"
          >
            <div className="font-mono text-[12px] uppercase tracking-[0.3em] text-text">Новый ранг</div>
            <div className="font-head text-[clamp(56px,12vw,140px)] leading-none text-accent">{rankUp}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
