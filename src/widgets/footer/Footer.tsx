import Link from "next/link";
import { CONTACTS, SHOP_URL, SOCIALS } from "@/shared/config/links";

const label = "font-mono text-[11px] uppercase tracking-[0.18em] text-muted";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div id="contacts" className="mx-auto grid max-w-[1240px] scroll-mt-20 gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr] lg:px-10">
        <div>
          <div className="font-unb text-[28px] font-black uppercase leading-none">
            OG<span className="text-accent">BUDA</span>
          </div>
          <p className="mt-3 max-w-sm text-[13px] text-muted">База своих. Тур, релизы, движ и Родные — в одном месте.</p>
          <a
            href={SHOP_URL}
            target="_blank"
            rel="noopener"
            className="mt-6 inline-flex min-h-11 items-center bg-accent px-5 text-[12px] font-semibold uppercase tracking-[0.12em] text-on-accent hover:opacity-90"
          >
            Магазин RNDM
          </a>
        </div>

        <div>
          <div className={label}>Контакты</div>
          <ul className="mt-3 space-y-3">
            {CONTACTS.map((c) => (
              <li key={c.email}>
                <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">{c.label}</div>
                <a href={`mailto:${c.email}`} className="flex min-h-9 items-center break-all text-[15px] hover:text-accent">
                  {c.email}
                </a>
                <div className="text-[12px] text-muted">{c.note}</div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className={label}>Соцсети</div>
          <ul className="mt-3">
            {SOCIALS.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener" className="flex min-h-11 items-baseline justify-between gap-3 border-b border-line hover:text-accent">
                  <span className="text-[15px]">{s.label}</span>
                  <span className="font-mono text-[12px] text-muted">{s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <nav className="mx-auto flex max-w-[1240px] flex-wrap gap-x-5 gap-y-1 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted sm:px-6 lg:px-10">
          {[
            ["/", "Обзор"],
            ["/home", "Главная"],
            ["/tour", "Выезды"],
            ["/listen", "Слушать"],
            ["/albums", "Альбомы"],
            ["/club", "Паспорт"],
            ["/demo-board", "Демки"],
            ["/artist", "Для команды"],
          ].map(([h, l]) => (
            <Link key={h} href={h} className="flex min-h-11 items-center hover:text-accent">
              {l}
            </Link>
          ))}
        </nav>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-1 px-4 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-muted sm:flex-row sm:justify-between sm:px-6 lg:px-10">
          <span>Фан-концепт · неофициальный сайт</span>
          <span>Обложки и фото © артист и лейбл</span>
        </div>
      </div>
    </footer>
  );
}
