import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-10">
        <div>
          <div className="font-unb text-[28px] font-black uppercase leading-none">
            OG<span className="text-accent">BUDA</span>
          </div>
          <p className="mt-3 max-w-sm text-[13px] text-muted">База своих. Сделано фанатами для Родных.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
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
