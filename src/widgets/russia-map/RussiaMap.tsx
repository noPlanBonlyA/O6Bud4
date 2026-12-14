"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { fmt } from "@/shared/ui/kit";

export interface MapCity {
  id: string;
  name: string;
  lon: number | null;
  lat: number | null;
  votes: number;
}

const W = 1000;
const H = 520;
const LON0 = 19, LON1 = 181, LAT0 = 41, LAT1 = 78.5;
/** Простая равнопромежуточная проекция — достаточно для «делёжки районов» */
const proj = (lon: number, lat: number): [number, number] => {
  const x = ((lon - LON0) / (LON1 - LON0)) * W;
  const y = ((LAT1 - lat) / (LAT1 - LAT0)) * H;
  return [x, y];
};

// Грубый контур России (lon, lat)
const OUTLINE: [number, number][] = [
  [28, 69.8], [33, 69.5], [41, 67.2], [44, 68.5], [53, 68.6], [60, 69.8], [66, 69.5], [69, 73], [73, 72.8], [80, 73.5],
  [87, 75.2], [97, 76.2], [104, 77.7], [113, 73.8], [120, 73.1], [129, 72.2], [140, 72.6], [150, 71.6], [160, 70.1], [170, 70],
  [180, 68.8], [180, 65], [177, 62.5], [170, 60], [163, 57.5], [162, 54.5], [156.5, 51], [155.5, 57], [150, 59.5], [143, 59.2],
  [137, 54], [141, 52.5], [140, 48], [135, 43.6], [131, 42.6], [130.5, 45], [133, 46.5], [134.5, 48.3], [127.5, 50], [120, 52.6],
  [117, 49.8], [108, 49.4], [98, 50], [88, 49.5], [80, 51], [73, 54], [70, 55.2], [61, 54], [56, 51], [50, 51.5],
  [47, 48], [48, 45.5], [47.5, 42], [40, 43.4], [37, 45], [39, 47], [38.5, 48], [40, 49.6], [35.5, 52], [32, 52.5],
  [31, 55], [28, 56], [27.5, 58], [28, 59.6], [30, 61], [31, 63.5], [30, 66], [29, 69],
];
const OUTLINE_D = "M" + OUTLINE.map(([lo, la]) => proj(lo, la).map((v) => v.toFixed(1)).join(",")).join("L") + "Z";

export function RussiaMap({ cities, highlight }: { cities: MapCity[]; highlight?: string | null }) {
  const [hover, setHover] = useState<string | null>(null);
  const placed = cities.filter((c) => c.lon !== null && c.lat !== null);
  const max = Math.max(1, ...placed.map((c) => c.votes));
  const capital = placed[0]?.id;

  return (
    <div className="relative w-full overflow-hidden border border-line bg-surface">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Карта спроса по городам">
        <defs>
          <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.4" fill="var(--muted)" opacity="0.35" />
          </pattern>
          <clipPath id="ru">
            <path d={OUTLINE_D} />
          </clipPath>
        </defs>
        <rect width={W} height={H} fill="url(#dots)" clipPath="url(#ru)" />
        <path d={OUTLINE_D} fill="none" stroke="var(--line)" strokeWidth="1.5" />
        {placed.map((c) => {
          const [x, y] = proj(c.lon!, c.lat!);
          const r = 5 + Math.sqrt(c.votes / max) * 34;
          const on = hover === c.id || highlight === c.id;
          return (
            <g key={c.id} onMouseEnter={() => setHover(c.id)} onMouseLeave={() => setHover(null)} className="cursor-pointer">
              <motion.circle
                cx={x}
                cy={y}
                initial={false}
                animate={{ r }}
                transition={{ type: "spring", stiffness: 120, damping: 14 }}
                fill="var(--accent)"
                fillOpacity={on ? 0.55 : 0.28}
                stroke="var(--accent)"
                strokeWidth={on ? 2 : 1}
              />
              <circle cx={x} cy={y} r={3} fill="var(--text)" />
              {c.id === capital && (
                <g transform={`translate(${x - 14}, ${y - r - 30})`} aria-label="Столица ОПГ">
                  <path d="M2 20h24l-2.5-13-6.5 6-3-9-3 9-6.5-6z" fill="var(--accent)" stroke="var(--bg)" strokeWidth="1.5" />
                </g>
              )}
              {(on || c.id === capital || c.votes / max > 0.45) && (
                <text x={x + r + 6} y={y + 4} fill="var(--text)" fontSize="15" fontFamily="var(--f-mono)">
                  {c.name} · {fmt(c.votes)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="absolute bottom-2 left-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
        Делёжка районов · сезон 26/27
      </div>
    </div>
  );
}
