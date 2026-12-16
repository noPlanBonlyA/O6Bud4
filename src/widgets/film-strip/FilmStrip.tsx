"use client";
import Image from "@/shared/ui/Pic";
import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";
import { MERCH_FRAMES } from "@/shared/mocks/demos";
import { SHOP_URL } from "@/shared/config/links";
import { applyResult, guarded } from "@/entities/session/model";
import { Container, fmt, Kicker } from "@/shared/ui/kit";
import { IconCheck } from "@/shared/ui/icons";

/** Контактный лист: «какой кадр на мерч» */
export function FilmStrip() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [mine, setMine] = useState<string[]>([]);

  useEffect(() => {
    api.poll("merch").then((p) => { setCounts(p.counts); setMine(p.mine); }).catch(() => {});
  }, []);

  async function vote(id: string) {
    const r = await guarded(() => api.vote("merch", id), "Голосовать за мерч могут свои");
    if (r) {
      applyResult(r);
      setCounts(r.poll.counts);
      setMine(r.poll.mine);
    }
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const leader = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "f13a";

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Kicker>Раздел 03 · плёнка</Kicker>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-head text-[clamp(34px,7vw,84px)] leading-[0.92]">Какой кадр на мерч?</h2>
          <p className="max-w-sm text-[14px] text-muted">Голосуй за кадр — лидер уходит в печать на футболки сезона. Один голос, можно передумать.{" "}
            <a href={SHOP_URL} target="_blank" rel="noopener" className="whitespace-nowrap text-text underline decoration-accent underline-offset-4 hover:text-accent">
              Готовый мерч — в магазине RNDM
            </a>
          </p>
        </div>
      </Container>

      <div className="no-scrollbar mt-10 overflow-x-auto">
        <div className="film mx-auto w-max min-w-full px-4 py-2 sm:px-6 lg:px-10">
          <div className="film-perf" />
          <div className="flex gap-3 py-3">
            {MERCH_FRAMES.map((f, i) => {
              const on = mine.includes(f.id);
              const isLead = f.id === leader;
              return (
                <figure key={f.id} className="relative w-[200px] shrink-0 sm:w-[240px]">
                  <div className="relative aspect-[4/5] overflow-hidden bg-black">
                    <Image src={f.photo} alt={`Кадр ${f.label}`} fill sizes="240px" className="object-cover grayscale contrast-125" />
                    {isLead && (
                      <svg className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)]" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                        <path d="M6 9 C 30 2, 75 3, 94 8 C 98 30, 97 70, 93 92 C 70 98, 28 97, 7 93 C 2 70, 3 30, 8 6" fill="none" stroke="var(--signal)" strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                      </svg>
                    )}
                  </div>
                  <figcaption className="mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#d9d2c2]/80">
                    <span>{f.label} ▸ KODAK 400</span>
                    <span>{Math.round(((counts[f.id] ?? 0) / total) * 100)}%</span>
                  </figcaption>
                  <button
                    onClick={() => vote(f.id)}
                    data-demo={`merch-${i}`}
                    className={
                      "mt-2 flex min-h-11 w-full items-center justify-center gap-2 border text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors " +
                      (on ? "border-accent bg-accent text-on-accent" : "border-[#3a3733] text-[#e8e2d4] hover:border-accent")
                    }
                  >
                    {on ? (<><IconCheck width={16} height={16} /> Мой выбор</>) : "На мерч"}
                  </button>
                  <div className="mt-1 text-center font-mono text-[10px] text-[#d9d2c2]/50">{fmt(counts[f.id] ?? 0)} голосов</div>
                  {isLead && (
                    <span className="marker pointer-events-none absolute -right-3 -top-6 rotate-[-8deg] text-[34px] text-signal">ОНО!</span>
                  )}
                </figure>
              );
            })}
          </div>
          <div className="film-perf" />
        </div>
      </div>
    </section>
  );
}
