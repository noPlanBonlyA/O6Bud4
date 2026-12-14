"use client";
import Image from "@/shared/ui/Pic";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { api } from "@/shared/api/client";
import type { CityDTO } from "@/shared/api/types";
import { SHELF } from "@/shared/mocks/albums";
import { setTheme, themeStore } from "@/features/theme/model";
import { RussiaMap } from "@/widgets/russia-map/RussiaMap";
import { MiniListen } from "./MiniListen";
import { ButtonLink, Container, Duotone, Kicker, Sticker } from "@/shared/ui/kit";
import { IconArrow, IconLock, IconPlay } from "@/shared/ui/icons";

const CHAPTERS = [
  { id: "themes", title: "Темы по альбомам" },
  { id: "listen", title: "Комната прослушивания" },
  { id: "map", title: "Делёжка районов" },
  { id: "passport", title: "Паспорт ОПГ" },
  { id: "ranks", title: "Ранги и Авторитет" },
  { id: "demos", title: "Доска демок" },
  { id: "merch", title: "Кадр на мерч" },
  { id: "team", title: "Что получает Буда" },
];

function Chapter({
  n,
  id,
  title,
  what,
  gain,
  href,
  cta,
  children,
  flip,
}: {
  n: number;
  id: string;
  title: string;
  what: ReactNode;
  gain: ReactNode;
  href: string;
  cta: string;
  children: ReactNode;
  flip?: boolean;
}) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-line py-16 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-16 [&>*]:min-w-0">
        <div className={flip ? "lg:order-2" : ""}>
          <div className="font-mono text-[12px] text-accent">{String(n).padStart(2, "0")} / {String(CHAPTERS.length).padStart(2, "0")}</div>
          <h2 lang="ru" className="font-head mt-3 text-[clamp(26px,3.9vw,54px)] leading-[0.95] hyphens-auto">{title}</h2>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed">{what}</p>
          <div className="mt-5 max-w-lg border-l-2 border-accent pl-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">Что это даёт</div>
            <p className="mt-1 text-[15px] leading-relaxed text-muted">{gain}</p>
          </div>
          <Link href={href} className="mt-6 inline-flex min-h-11 items-center gap-2 font-mono text-[12px] uppercase tracking-[0.16em] hover:text-accent">
            {cta} <IconArrow width={18} height={18} />
          </Link>
        </div>
        <div>{children}</div>
      </Container>
    </section>
  );
}

function ThemePicker() {
  const cur = themeStore.use();
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {SHELF.map((a) => (
          <button
            key={a.id}
            onClick={() => setTheme(a.theme)}
            aria-pressed={cur === a.theme}
            className={"group relative aspect-square overflow-hidden bg-surface " + (cur === a.theme ? "outline outline-2 outline-offset-2 outline-accent" : "")}
          >
            <Image src={a.covers[a.covers.length - 1]} alt={`Тема ${a.title}`} fill sizes="(max-width: 640px) 30vw, 200px" className={"object-cover transition-transform duration-300 group-hover:scale-105 " + (a.theme === "freerio3" ? "grayscale" : "")} />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-left font-mono text-[9px] uppercase tracking-[0.12em] text-white sm:text-[10px]">
              {a.title}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        <span>Нажми любую обложку</span>
        <button onClick={() => setTheme("base")} className="min-h-11 hover:text-text">Сбросить</button>
      </div>
    </div>
  );
}

function PassportPreview() {
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL("ogbuda://pass/demo", { margin: 0, width: 200 }).then(setQr).catch(() => {});
  }, []);
  return (
    <div className="mx-auto flex max-w-[420px] items-end gap-4">
      <div data-theme="szn" className="relative aspect-[9/16] w-[58%] overflow-hidden bg-bg text-text shadow-2xl">
        <Image src="/img/szn.jpg" alt="" fill sizes="240px" className="object-cover opacity-55" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,var(--bg)_65%)]" />
        <div className="relative flex h-full flex-col p-4">
          <div className="flex justify-between font-mono text-[8px] uppercase tracking-[0.18em]">
            <span>Паспорт ОПГ<br />№ 7A21C0DE</span>
            <span className="font-unb text-[11px] font-black">OG<span className="text-accent">BUDA</span></span>
          </div>
          <div className="mt-auto">
            <div className="font-head text-[22px] leading-none">rodnoy_72</div>
            <div className="mt-2 grid grid-cols-2 gap-y-1 font-mono text-[8px] uppercase tracking-[0.12em]">
              <span className="text-muted">Город</span><span>Тюмень</span>
              <span className="text-muted">Ранг</span><span className="text-accent">Бригадир</span>
              <span className="text-muted">Альбом</span><span>SZN</span>
            </div>
            <div className="mt-3 inline-block bg-white p-1.5">
              {qr ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qr} alt="" className="h-14 w-14" />
              ) : (
                <div className="h-14 w-14" />
              )}
            </div>
          </div>
        </div>
      </div>
      <ul className="flex-1 space-y-3 text-[13px] text-muted">
        <li><span className="text-text">QR каждые 30 с</span> — вход на концерт, скриншот не пройдёт.</li>
        <li><span className="text-text">PNG 1080×1920</span> — в сторис одним нажатием.</li>
        <li><span className="text-text">Альбом жизни</span> красит паспорт в цвета обложки.</li>
      </ul>
    </div>
  );
}

const RANK_LADDER = [
  ["Новенький", 0],
  ["Пехота", 300],
  ["Бригадир", 1500],
  ["Авторитет", 5000],
  ["OG", 10000],
] as const;

function Ranks() {
  return (
    <div className="space-y-6">
      <ol className="grid grid-cols-5 gap-px bg-line">
        {RANK_LADDER.map(([t, n], i) => (
          <li key={t} className={"bg-bg p-2 sm:p-3 " + (i === 2 ? "outline outline-2 -outline-offset-2 outline-accent" : "")}>
            <div className="font-mono text-[9px] text-muted sm:text-[10px]">{n.toLocaleString("ru-RU")}</div>
            <div className={"font-head mt-4 text-[11px] leading-none sm:text-[15px] " + (i === 2 ? "text-accent" : "")}>{t}</div>
          </li>
        ))}
      </ol>
      <div className="grid grid-cols-2 gap-px bg-line text-[13px]">
        {[
          ["Пришёл на концерт (QR)", "+300"],
          ["Купил билет через сайт", "+150"],
          ["Сходка", "+100"],
          ["Привёл друга", "+100"],
          ["Позвал в свой город", "+50"],
          ["Дослушал трек", "+10"],
        ].map(([a, b]) => (
          <div key={a} className="flex items-center justify-between gap-2 bg-bg px-3 py-2.5">
            <span>{a}</span>
            <span className="font-mono text-accent">{b}</span>
          </div>
        ))}
      </div>
      <p className="text-[13px] text-muted">Начисление нельзя получить дважды: каждое действие засчитывается один раз — на сервере и в базе.</p>
    </div>
  );
}

function MiniBoard() {
  const notes = [
    ["в работе", "демка_01_ночь", "бит готов, куплет один", "412"],
    ["доделать", "демка_03_free", "нужен второй куплет", "537"],
    ["в стол", "демка_05_сити", "старый звук, вернуть?", "96"],
  ];
  return (
    <div className="whiteboard p-4 sm:p-6">
      <div className="grid grid-cols-3 gap-3">
        {notes.map(([col, t, note, v], i) => (
          <div key={col}>
            <div className="marker border-b-2 border-[#1b1b1b] text-[20px] leading-none text-[#1b1b1b] sm:text-[26px]">{col}</div>
            <div className="mt-3 bg-[#fff8b8] p-2 text-[#1b1b1b] shadow-[0_8px_18px_-8px_rgba(0,0,0,.45)] sm:p-3" style={{ transform: `rotate(${[-2, 1.5, -1][i]}deg)` }}>
              <div className="font-mono text-[10px] font-bold sm:text-[11px]">{t}</div>
              <div className="marker mt-1 text-[14px] leading-tight text-[#2b4fd1] sm:text-[16px]">{note}</div>
              <div className="mt-2 flex items-center justify-between font-mono text-[9px] sm:text-[10px]">
                <span>{v} голосов</span>
                <IconPlay width={14} height={14} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-1.5 font-mono text-[10px] text-[#555]">
        <IconLock width={12} height={12} /> голосуют Бригадиры и выше — от 1 500 Авторитета
      </div>
    </div>
  );
}

function MiniFilm() {
  const frames = [
    ["/img/buda3.jpg", "12A"],
    ["/img/buda5.jpg", "13A"],
    ["/img/buda7.jpg", "14A"],
  ];
  return (
    <div className="film px-3 py-1">
      <div className="film-perf" />
      <div className="grid grid-cols-3 gap-2 py-2">
        {frames.map(([src, l], i) => (
          <figure key={l} className="relative">
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image src={src} alt={`Кадр ${l}`} fill sizes="(max-width: 640px) 30vw, 200px" className="object-cover grayscale contrast-125" />
              {i === 1 && (
                <svg className="absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)]" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                  <path d="M6 9 C 30 2, 75 3, 94 8 C 98 30, 97 70, 93 92 C 70 98, 28 97, 7 93 C 2 70, 3 30, 8 6" fill="none" stroke="var(--signal)" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
                </svg>
              )}
            </div>
            <figcaption className="mt-1 font-mono text-[9px] uppercase text-[#d9d2c2]/80">{l} ▸ KODAK 400</figcaption>
            {i === 1 && <span className="marker absolute right-1 top-1 rotate-[-8deg] text-[26px] text-signal drop-shadow-[0_1px_0_rgba(0,0,0,.8)]">ОНО!</span>}
          </figure>
        ))}
      </div>
      <div className="film-perf" />
    </div>
  );
}

function TeamTable() {
  const rows = [
    ["Куда везти тур", "Карта спроса по городам"],
    ["Что выпустить синглом", "Голоса самых вовлечённых"],
    ["Контент для соцсетей", "Пики комментариев по секундам"],
    ["Связь с фанатами", "Пейджер в Telegram по сегментам"],
  ];
  return (
    <div>
      <div className="divide-y divide-line border-y border-line">
        {rows.map(([a, b]) => (
          <div key={a} className="grid grid-cols-2 gap-3 py-3 text-[14px]">
            <span className="font-semibold">{a}</span>
            <span className="text-muted">{b}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 bg-signal p-5 text-white">
        <div className="font-unb text-[18px] font-black uppercase leading-tight">Что нужно от команды — почти ничего</div>
        <p className="mt-2 text-[14px] opacity-90">Даты и ссылки на билеты раз в тур, пара заметок к премьере и добро на голосования.</p>
      </div>
    </div>
  );
}

export function IntroPage() {
  const [cities, setCities] = useState<CityDTO[]>([]);
  useEffect(() => {
    api.cities().then((r) => setCities(r.cities)).catch(() => {});
  }, []);

  return (
    <>
      {/* Первый экран */}
      <section className="relative overflow-hidden">
        <Container className="grid gap-10 pb-14 pt-10 sm:pt-16 lg:grid-cols-[1.25fr_1fr] lg:items-end [&>*]:min-w-0">
          <div>
            <Kicker>Фан-концепт для OG Buda и команды · обзор за минуту</Kicker>
            <h1 className="font-head mt-5 text-[clamp(30px,5.6vw,84px)] leading-[0.92] [overflow-wrap:normal]">
              Сайт, где Родные — <span className="text-accent">не подписчики, а ОПГ</span>
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted">
              Не дискография, а база своих: фанаты решают, куда везти тур и что выпустить синглом, слушают премьеры вместе
              и копят Авторитет за выезды. Ниже — все фишки по очереди, каждую можно потрогать.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/home?demo=1">
                <IconPlay width={18} height={18} /> Демо за 60 секунд
              </ButtonLink>
              <ButtonLink href="/home" variant="line">Открыть сайт</ButtonLink>
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
              <Image src="/img/buda1.jpg" alt="OG Buda" fill priority fetchPriority="high" quality={60} sizes="(max-width: 1024px) 92vw, 460px" className="object-cover" style={{ filter: "var(--hero-filter)" }} />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--bg),transparent_55%)]" />
              <Sticker className="absolute right-3 top-3" />
              <div className="absolute bottom-4 left-4 font-unb text-[clamp(44px,8vw,84px)] font-black uppercase leading-[0.85]">
                OG<br /><span className="text-accent">BUDA</span>
              </div>
            </div>
          </div>
        </Container>

        {/* цифры */}
        <Container>
          <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
            {[
              ["10", "тем по альбомам"],
              ["7", "экранов"],
              ["13", "способов заработать Авторитет"],
              ["≈0", "работы для команды"],
            ].map(([n, l]) => (
              <div key={l} className="bg-bg p-4 sm:p-5">
                <dt className="font-head text-[clamp(32px,5vw,56px)] leading-none text-accent">{n}</dt>
                <dd className="mt-2 text-[13px] text-muted">{l}</dd>
              </div>
            ))}
          </dl>
        </Container>

        {/* оглавление */}
        <Container className="mt-10">
          <nav aria-label="Фишки сайта" className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {CHAPTERS.map((c, i) => (
              <a key={c.id} href={`#${c.id}`} className="flex min-h-14 items-center gap-3 bg-bg px-4 text-[14px] transition-colors hover:bg-surface hover:text-accent">
                <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                {c.title}
              </a>
            ))}
          </nav>
        </Container>
      </section>

      <div className="mt-16">
        <Chapter
          n={1}
          id="themes"
          title="Сайт переодевается в альбомы"
          what="Сверху — панель из обложек. Клик — и весь сайт меняет цвета, шрифт заголовков и фото в шапке: фиолет FREERIO 2, джерси SZN, неон POX VAWË, ч/б «Скучаю, но работаю»."
          gain="Каждый релиз получает свою визуальную жизнь на сайте, а фанат выбирает «свою» эпоху. Попробуй прямо здесь."
          href="/albums"
          cta="Альбомная полка"
        >
          <ThemePicker />
        </Chapter>

        <Chapter
          n={2}
          id="listen"
          flip
          title="Премьера, которую слушают вместе"
          what="Комната прослушивания: комментарии всплывают на своей секунде трека, красные пузыри с OG — заметки самого Буды, оценка открывается только после 80% трека, справа killfeed как в CS."
          gain="Релиз становится событием, а не очередной ссылкой. Видно, какие секунды цепляют сильнее всего, — готовые тайм-коды для нарезки."
          href="/listen"
          cta="Зайти в комнату"
        >
          <MiniListen />
        </Chapter>

        <Chapter
          n={3}
          id="map"
          title="Делёжка районов"
          what="Фанаты зовут Буду в свой город — точки на карте растут, лидер сезона получает корону «столицы ОПГ». Тут же ранний доступ к билетам и голосование за сетлист."
          gain="Карта реального спроса вместо догадок по комментам: куда везти тур и где ставить дополнительную дату."
          href="/tour"
          cta="Выезды и карта"
        >
          <RussiaMap cities={cities} />
        </Chapter>

        <Chapter
          n={4}
          id="passport"
          flip
          title="Паспорт ОПГ"
          what="Ник, город, «альбом жизни» и фото — паспорт своего. Живой QR для входа на концерт и картинка для сторис."
          gain="Регистрация, которую хочется показать. Каждая сторис с паспортом — бесплатная реклама."
          href="/club"
          cta="Собрать паспорт"
        >
          <PassportPreview />
        </Chapter>

        <Chapter
          n={5}
          id="ranks"
          title="Ранги и Авторитет"
          what="Новенький → Пехота → Бригадир → Авторитет → OG. Авторитет копится за концерты, билеты, сходки, друзей и прослушивания."
          gain="Повод возвращаться между релизами. Самые преданные видны по рангу — им ранний доступ, голос по демкам и мерч."
          href="/club"
          cta="Ранги и история"
        >
          <Ranks />
        </Chapter>

        <Chapter
          n={6}
          id="demos"
          flip
          title="Доска демок"
          what="Белая доска с колонками «в работе», «доделать», «в стол». 30 секунд каждой демки, голосуют только Бригадиры и выше."
          gain="Быстрый фокус-тест: что выпустить синглом, решает ядро аудитории, а не случайные люди."
          href="/demo-board"
          cta="Открыть доску"
        >
          <MiniBoard />
        </Chapter>

        <Chapter
          n={7}
          id="merch"
          title="Какой кадр на мерч"
          what="Контактный лист с плёнкой: фанаты голосуют за кадр, лидер обведён красным маркером и уходит в печать."
          gain="Мерч, который уже продан на этапе выбора: люди покупают то, за что голосовали."
          href="/home"
          cta="Плёнка на главной"
        >
          <MiniFilm />
        </Chapter>

        <Chapter
          n={8}
          id="team"
          flip
          title="Что получает Буда"
          what="Кабинет: карта спроса, рейтинг треков, пики комментариев и пейджер — короткие сообщения Родным прямо в Telegram по городам и рангам."
          gain="Решения по туру, синглам и контенту — на цифрах. От команды — почти ничего."
          href="/artist"
          cta="Кабинет для команды"
        >
          <TeamTable />
        </Chapter>
      </div>

      {/* Финал */}
      <section className="relative">
        <Duotone src="/img/buda2.jpg" alt="" className="h-[60vh] min-h-[380px] w-full" position="50% 30%" />
        <div className="absolute inset-0 z-10 flex items-end">
          <Container className="pb-12">
            <blockquote className="font-head max-w-3xl text-[clamp(30px,5.5vw,72px)] leading-[0.95]">«Всё ещё в пути, но стал честнее»</blockquote>
            <div className="mt-3 font-mono text-[12px] uppercase tracking-[0.22em] text-muted">— OG Buda, 2025</div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/home?demo=1">
                <IconPlay width={18} height={18} /> Демо за 60 секунд
              </ButtonLink>
              <ButtonLink href="/home" variant="line">Открыть сайт</ButtonLink>
            </div>
          </Container>
        </div>
      </section>
    </>
  );
}
