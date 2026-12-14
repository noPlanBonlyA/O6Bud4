"use client";
import Image from "@/shared/ui/Pic";
import { useEffect, useRef, useState } from "react";
import { themeByKey } from "@/shared/config/themes";
import { themeStore } from "@/features/theme/model";
import { Container, Sticker } from "@/shared/ui/kit";

export function Hero() {
  const key = themeStore.use();
  const t = themeByKey(key);
  // запоминаем предыдущую тему, чтобы плавно перекрыть её новой
  const [prev, setPrev] = useState<typeof t | null>(null);
  const last = useRef(t);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (last.current.key !== t.key) {
      setPrev(last.current);
      last.current = t;
    }
  }, [t]);
  return (
    <section className="relative">
      <Container className="pt-4 sm:pt-6">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface sm:aspect-[16/9]">
          {/* предыдущая картинка остаётся под новой, новая проявляется CSS-анимацией (~600 мс) */}
          {prev && prev.key !== t.key && (
            <div className="absolute inset-0" key={"prev-" + prev.key}>
              <Image src={prev.hero} alt="" fill sizes="(max-width: 640px) 92vw, (max-width: 1240px) 96vw, 1160px" quality={60} className="object-cover" style={{ filter: "var(--hero-filter)", objectPosition: "50% 35%" }} />
            </div>
          )}
          <div key={t.key} className={"absolute inset-0 " + (mounted ? "hero-in" : "")}>
            <Image
              src={t.hero}
              alt={t.key === "base" ? "OG Buda" : `Обложка ${t.title}`}
              fill
              priority={t.key === "base"}
              fetchPriority={t.key === "base" ? "high" : "auto"}
              quality={60}
              sizes="(max-width: 640px) 92vw, (max-width: 1240px) 96vw, 1160px"
              className="object-cover"
              style={{ filter: "var(--hero-filter)", objectPosition: "50% 35%" }}
            />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--bg)_2%,transparent_55%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--bg)_70%,transparent),transparent_45%)]" />
          <Sticker className="absolute right-3 top-3 sm:right-6 sm:top-6" />
          <div className="absolute left-3 top-3 font-mono text-[10px] uppercase tracking-[0.22em] text-text/80 sm:left-6 sm:top-6">
            {t.key === "base" ? "Сезон 26/27" : `Тема · ${t.title}`}
          </div>
        </div>

        <div className="relative z-10 -mt-[22vw] grid gap-6 sm:-mt-[14vw] lg:-mt-[150px] lg:grid-cols-[1fr_auto] lg:items-end">
          <h1 className="font-head select-none leading-[0.8]" aria-label="OG Buda">
            <span className="block text-[clamp(84px,24vw,280px)]">OG</span>
            <span className="block text-[clamp(84px,24vw,280px)] text-accent">BUDA</span>
          </h1>
          <dl className="grid gap-3 border-l-2 border-accent pl-4 font-mono text-[11px] uppercase tracking-[0.2em] text-muted lg:mb-6">
            <div>
              <dt className="sr-only">Имя</dt>
              <dd className="text-text">Григорий Ляхов · Тюмень</dd>
            </div>
            <div>
              <dt className="sr-only">Команда</dt>
              <dd>RNDM CREW · MELON MUSIC</dd>
            </div>
          </dl>
        </div>
      </Container>
    </section>
  );
}
