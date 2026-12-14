import Image from "@/shared/ui/Pic";
import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "accent" | "ghost" | "line";

const cls = (v: Variant) =>
  "inline-flex min-h-11 items-center justify-center gap-2 px-5 text-[13px] font-semibold uppercase tracking-[0.08em] transition-[transform,opacity,background-color] active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40 " +
  (v === "accent"
    ? "bg-accent text-on-accent hover:opacity-90"
    : v === "line"
      ? "border border-line text-text hover:border-accent hover:text-accent"
      : "text-text hover:text-accent");

export function Button({ variant = "accent", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button {...p} className={cls(variant) + " " + className} />;
}

export function ButtonLink({ href, variant = "accent", className = "", children }: { href: string; variant?: Variant; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={cls(variant) + " " + className}>
      {children}
    </Link>
  );
}

export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={"font-mono text-[11px] uppercase tracking-[0.22em] text-muted " + className}>{children}</div>;
}

export function SectionTitle({ kicker, title, children, ghost, className = "" }: { kicker?: string; title: ReactNode; children?: ReactNode; ghost?: string; className?: string }) {
  return (
    <div className={"relative " + className}>
      {ghost && <GhostPhoto src={ghost} />}
      <div className="relative z-10">
        {kicker && <Kicker>{kicker}</Kicker>}
        <h2 className="font-head mt-3 text-[clamp(34px,7vw,84px)] leading-[0.92]">{title}</h2>
        {children && <div className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">{children}</div>}
      </div>
    </div>
  );
}

/** Фото-призрак справа за заголовком раздела */
export function GhostPhoto({ src }: { src: string }) {
  return (
    <div className="ghost-photo" aria-hidden>
      <Image src={src} alt="" fill sizes="(max-width: 768px) 60vw, 560px" className="object-cover object-top" />
    </div>
  );
}

/** Дуотон: ч/б фото × var(--accent), снизу градиент в фон */
export function Duotone({ src, alt, className = "", position = "center", priority = false }: { src: string; alt: string; className?: string; position?: string; priority?: boolean }) {
  return (
    <div className={"duotone " + className}>
      <Image src={src} alt={alt} fill sizes="100vw" priority={priority} className="object-cover" style={{ objectPosition: position }} />
    </div>
  );
}

export function Sticker({ top = "ВНИМАНИЕ", bottom = "ЛЕКСИКА", className = "" }: { top?: string; bottom?: string; className?: string }) {
  return (
    <div className={"sticker-lex select-none px-3 py-2 text-center text-[10px] font-bold leading-tight sm:text-[12px] " + className}>
      <div>{top}</div>
      <div className="mt-0.5 border-t border-white/70 pt-0.5">{bottom}</div>
    </div>
  );
}

export function Bar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={"h-1.5 w-full bg-line " + className}>
      <div className="h-full bg-accent transition-[width] duration-700" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

export const Container = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={"mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-10 " + className}>{children}</div>
);

export const fmt = (n: number) => n.toLocaleString("ru-RU");
