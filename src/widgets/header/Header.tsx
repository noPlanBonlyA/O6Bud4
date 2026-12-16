"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "framer-motion";
import { openAuth, session } from "@/entities/session/model";
import { IconClose, IconMenu } from "@/shared/ui/icons";
import { SHOP_URL } from "@/shared/config/links";

const NAV = [
  { href: "/tour", label: "Выезды" },
  { href: "/listen", label: "Слушать" },
  { href: "/albums", label: "Альбомы" },
  { href: "/home#dvizh", label: "Движ" },
  { href: SHOP_URL, label: "Магазин", external: true },
  { href: "#contacts", label: "Контакты", external: true },
] as { href: string; label: string; external?: boolean }[];

const MORE = [
  { href: "/", label: "Обзор сайта за минуту" },
  { href: "/club", label: "Паспорт и ранги" },
  { href: "/demo-board", label: "Доска демок" },
  { href: "/artist", label: "Зачем это Буде" },
];

function Counter({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 90, damping: 18 });
  const text = useTransform(spring, (v) => Math.round(v).toLocaleString("ru-RU"));
  useEffect(() => spring.set(value), [value, spring]);
  return <motion.span>{text}</motion.span>;
}

export function Header() {
  const { me, pulse } = session.use();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-4 px-4 sm:px-6 lg:px-10">
        <Link href="/home" className="font-unb text-[17px] font-black uppercase leading-none tracking-tight" aria-label="OG Buda — главная">
          OG<span className="text-accent">BUDA</span>
        </Link>
        <nav className="ml-4 hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => {
            const c =
              "flex min-h-11 items-center px-3 font-mono text-[12px] uppercase tracking-[0.16em] transition-colors hover:text-accent " +
              (path === n.href ? "text-accent" : "text-text");
            return n.external ? (
              <a key={n.href} href={n.href} className={c} {...(n.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                {n.label}
              </a>
            ) : (
              <Link key={n.href} href={n.href} className={c}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {me ? (
            <Link
              href="/club"
              data-demo="me-chip"
              className="flex min-h-11 items-center gap-3 border border-line px-3 hover:border-accent"
              title="Паспорт и ранги"
            >
              <span className="hidden text-right sm:block">
                <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{me.rank}</span>
                <span className="block text-[12px] font-semibold leading-tight">{me.user.nick}</span>
              </span>
              <motion.span
                key={pulse}
                initial={{ scale: pulse ? 1.25 : 1 }}
                animate={{ scale: 1 }}
                className="font-unb text-[15px] font-bold text-accent tabular-nums"
              >
                <Counter value={me.authority} />
              </motion.span>
            </Link>
          ) : (
            <button
              onClick={() => openAuth()}
              data-demo="login"
              className="flex min-h-11 items-center bg-accent px-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-on-accent hover:opacity-90"
            >
              <span className="hidden sm:inline">Получить паспорт ОПГ</span>
              <span className="sm:hidden">Паспорт ОПГ</span>
            </button>
          )}
          <button
            className="flex h-11 w-11 items-center justify-center lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={open}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
          <div className="relative hidden lg:block">
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center px-3 font-mono text-[12px] uppercase tracking-[0.16em] hover:text-accent">
                Ещё
              </summary>
              <div className="absolute right-0 top-full mt-1 w-56 border border-line bg-surface p-1 shadow-2xl">
                {MORE.map((m) => (
                  <Link key={m.href} href={m.href} className="flex min-h-11 items-center px-3 text-[14px] hover:bg-bg hover:text-accent">
                    {m.label}
                  </Link>
                ))}
              </div>
            </details>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line lg:hidden"
          >
            {[...NAV, ...MORE].map((n) => {
              const c = "flex min-h-12 items-center border-b border-line px-4 font-unb text-[15px] uppercase";
              return "external" in n && n.external ? (
                <a key={n.href} href={n.href} className={c} onClick={() => setOpen(false)} {...(n.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                  {n.label}
                </a>
              ) : (
                <Link key={n.href} href={n.href} className={c}>
                  {n.label}
                </Link>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
