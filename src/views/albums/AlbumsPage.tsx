"use client";
import Image from "@/shared/ui/Pic";
import type { ReactNode } from "react";
import { ALBUMS, type Album } from "@/shared/mocks/albums";
import { setTheme } from "@/features/theme/model";
import { Button, Container, Kicker } from "@/shared/ui/kit";

/** Особое оформление каждой секции */
function Decor({ a }: { a: Album }) {
  switch (a.id) {
    case "opg":
      return (
        <div className="mt-8 space-y-2 font-mono text-[12px] uppercase tracking-[0.2em] text-accent">
          <div>СЦЕНА 1 · РЕСТОРАН · ВЕЧЕР</div>
          <div className="text-muted">СЦЕНА 2 · ТАКСИ · ЗАДНЕЕ СИДЕНЬЕ · НОЧЬ</div>
          <div className="text-muted">СЦЕНА 3 · ТЮМЕНЬ · ДЕТСТВО · ВОСПОМИНАНИЕ</div>
        </div>
      );
    case "freerio":
      return (
        <div className="mt-8 flex flex-wrap gap-1" aria-label="FREERIO">
          {"FREERIO".split("").map((ch, i) => (
            <span
              key={i}
              className="inline-block px-2 py-1 text-[28px] font-black"
              style={{
                fontFamily: ["var(--f-rubikmono)", "var(--f-oldstandard)", "var(--f-russo)", "var(--f-ptserif)", "var(--f-unbounded)"][i % 5],
                background: ["#f1e4d6", "var(--accent)", "#111", "#e7c84a", "#f1e4d6", "#111", "var(--accent)"][i],
                color: ["#111", "#1a0e12", "#f1e4d6", "#111", "#e85a9b", "#e7c84a", "#fff"][i],
                transform: `rotate(${[-6, 4, -3, 7, -5, 3, -4][i]}deg)`,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      );
    case "pox":
      return (
        <div className="whiteboard mt-8 max-w-md rotate-[-1deg] p-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <div className="marker border-b-2 border-[#1b1b1b] text-[30px] leading-none text-[#1b1b1b]">СНР</div>
              <div className="marker mt-3 space-y-1 text-[20px] text-[#2b4fd1]">
                <div>— куплет 2</div>
                <div>— сведение</div>
              </div>
            </div>
            <div>
              <div className="marker border-b-2 border-[#1b1b1b] text-[30px] leading-none text-[#1b1b1b]">pox vawe</div>
              <div className="relative mt-3 inline-block">
                <span className="marker text-[30px] text-signal">ОНО!</span>
                <svg className="absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)]" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden>
                  <ellipse cx="50" cy="30" rx="46" ry="25" fill="none" stroke="var(--signal)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
            </div>
          </div>
          <div className="marker mt-5 text-[16px] text-[#555]">Магнум: «Покс ваве?»</div>
        </div>
      );
    case "szn":
      return (
        <div className="mt-8">
          <div className="inline-block border-2 border-white bg-black px-4 py-2 font-unb text-[12px] font-bold tracking-[0.14em] text-white">
            ВНИМАНИЕ · НОВЫЙ СЕЗОН
          </div>
        </div>
      );
    case "sladkih":
      return (
        <div className="relative mt-10 h-28 w-28" aria-hidden>
          <div className="absolute inset-0 rounded-full border-[6px] border-accent shadow-[0_0_40px_var(--accent),inset_0_0_30px_var(--accent)]" />
        </div>
      );
    default:
      return null;
  }
}

function Covers({ a }: { a: Album }) {
  if (a.covers.length > 1) {
    return (
      <div className={"grid grid-cols-2 gap-3 " + (a.id === "skuchau" ? "bg-white/5 p-3" : "")}>
        {a.covers.map((c, i) => (
          <div key={c} className="relative aspect-square overflow-hidden bg-surface">
            <Image src={c} alt={`${a.title} — обложка ${i + 1}`} fill sizes="(max-width: 1024px) 50vw, 300px" className="object-cover" />
            <span className="absolute bottom-2 left-2 bg-bg/80 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em]">
              {a.id === "skuchau" ? (i === 0 ? "2023 · мама" : "2025 · бабушка") : i === 0 ? "0.5" : "полная"}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="relative aspect-square overflow-hidden bg-surface">
      <Image src={a.covers[0]} alt={`Обложка ${a.title}`} fill sizes="(max-width: 1024px) 100vw, 600px" className={"object-cover " + (a.id === "freerio3" ? "grayscale" : "")} />
    </div>
  );
}

function Section({ a, i, children }: { a: Album; i: number; children?: ReactNode }) {
  const flip = i % 2 === 1;
  return (
    <section data-theme={a.theme} id={a.id} className="relative overflow-hidden bg-bg text-text">
      {a.id === "szn" && <div className="jersey h-5 w-full" />}
      <Container className="grid gap-10 py-20 sm:py-28 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className={flip ? "lg:order-2" : ""}>
          <Covers a={a} />
        </div>
        <div>
          <Kicker>
            {a.date}
            {a.meta ? ` · ${a.meta}` : ""}
          </Kicker>
          <h2 className="font-head mt-4 text-[clamp(44px,8vw,104px)] leading-[0.9]">{a.title}</h2>
          <p className="mt-6 text-[19px] leading-snug">{a.lead}</p>
          {a.body.map((p) => (
            <p key={p} className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">{p}</p>
          ))}
          {a.guests && (
            <div className="mt-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">Гости</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {a.guests.map((g) => (
                  <span key={g} className="border border-line px-3 py-1.5 text-[13px]">{g}</span>
                ))}
              </div>
            </div>
          )}
          <Decor a={a} />
          {children}
          <Button variant="line" className="mt-8" onClick={() => setTheme(a.theme)}>
            Оформить сайт в {a.title}
          </Button>
        </div>
      </Container>
    </section>
  );
}

export function AlbumsPage() {
  return (
    <>
      <Container className="py-16 sm:py-24">
        <Kicker>Альбомная полка</Kicker>
        <h1 className="font-head mt-4 text-[clamp(48px,11vw,150px)] leading-[0.85]">Полка</h1>
        <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-muted">
          Каждый альбом — в цветах и шрифте своей обложки. Факты — из того, что рассказывал сам Буда, и из разборов.
        </p>
        <nav className="no-scrollbar mt-8 flex gap-2 overflow-x-auto">
          {ALBUMS.map((a) => (
            <a key={a.id} href={`#${a.id}`} className="flex min-h-11 shrink-0 items-center border border-line px-4 font-mono text-[11px] uppercase tracking-[0.14em] hover:border-accent hover:text-accent">
              {a.year} · {a.title}
            </a>
          ))}
        </nav>
      </Container>
      {ALBUMS.map((a, i) => (
        <Section key={a.id} a={a} i={i}>
          {a.id === "skuchau" && (
            <blockquote className="mt-6 border-l-2 border-accent pl-4 font-head text-[24px] leading-tight">«Всё ещё в пути, но стал честнее»</blockquote>
          )}
        </Section>
      ))}
    </>
  );
}
