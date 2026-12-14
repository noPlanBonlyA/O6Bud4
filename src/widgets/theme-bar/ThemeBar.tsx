"use client";
import Image from "@/shared/ui/Pic";
import { THEMES } from "@/shared/config/themes";
import { setTheme, themeStore } from "@/features/theme/model";

export function ThemeBar() {
  const cur = themeStore.use();
  return (
    <div className="border-b border-line bg-bg/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] items-center gap-3 px-4 py-2 sm:px-6 lg:px-10">
        <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.22em] text-muted sm:block">Оформление</span>
        <div className="no-scrollbar -my-1 flex flex-1 items-center gap-2 overflow-x-auto py-1" role="radiogroup" aria-label="Оформление сайта">
          {THEMES.map((t) => {
            const on = cur === t.key;
            return (
              <button
                key={t.key}
                role="radio"
                aria-checked={on}
                aria-label={t.title}
                title={t.title}
                data-demo={`theme-${t.key}`}
                onClick={() => setTheme(t.key)}
                className="group relative flex h-11 shrink-0 items-center gap-2 rounded-full pr-1 outline-none"
              >
                <span
                  className={
                    "relative block h-9 w-9 overflow-hidden rounded-full ring-2 ring-offset-2 ring-offset-bg transition-all " +
                    (on ? "ring-accent" : "ring-transparent group-hover:ring-line")
                  }
                >
                  <Image src={t.cover} alt="" fill sizes="36px" className={"object-cover " + (t.grayscale ? "grayscale" : "")} />
                </span>
                <span
                  className={
                    "whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.14em] transition-colors " +
                    (on ? "text-text" : "hidden text-muted lg:inline")
                  }
                >
                  {t.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
