"use client";
import Image from "@/shared/ui/Pic";
import Link from "next/link";
import { SHELF } from "@/shared/mocks/albums";
import { setTheme, themeStore } from "@/features/theme/model";
import { Container, Kicker } from "@/shared/ui/kit";
import { IconArrow } from "@/shared/ui/icons";

export function AlbumShelf() {
  const cur = themeStore.use();
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="flex items-end justify-between gap-4">
          <div>
            <Kicker>Раздел 04 · полка</Kicker>
            <h2 className="font-head mt-3 text-[clamp(34px,7vw,84px)] leading-[0.92]">Альбомы</h2>
          </div>
          <Link href="/albums" className="flex min-h-11 items-center gap-2 font-mono text-[12px] uppercase tracking-[0.16em] hover:text-accent">
            Вся полка <IconArrow width={18} height={18} />
          </Link>
        </div>
        <p className="mt-3 max-w-md text-[14px] text-muted">Нажми на обложку — сайт переоденется в цвета альбома.</p>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {SHELF.map((a) => {
            const on = cur === a.theme;
            return (
              <button key={a.id} onClick={() => setTheme(a.theme)} className="group text-left" aria-pressed={on}>
                <div className={"relative aspect-square overflow-hidden bg-surface transition-transform duration-300 group-hover:-translate-y-1 " + (on ? "outline outline-2 outline-offset-4 outline-accent" : "")}>
                  <Image src={a.covers[a.covers.length - 1]} alt={`Обложка ${a.title}`} fill sizes="(max-width: 640px) 50vw, 240px" className={"object-cover " + (a.theme === "freerio3" ? "grayscale" : "")} />
                </div>
                <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{a.year}</div>
                <div className="mt-1 text-[15px] font-semibold leading-tight">{a.title}</div>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
