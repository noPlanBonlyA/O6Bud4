import { Duotone } from "@/shared/ui/kit";

export function QuoteBand({ src = "/img/buda2.jpg", quote, by, position = "50% 30%" }: { src?: string; quote: string; by: string; position?: string }) {
  return (
    <section className="relative">
      <Duotone src={src} alt="" className="h-[70vh] min-h-[420px] w-full" position={position} />
      <div className="absolute inset-0 z-10 flex items-end">
        <div className="mx-auto w-full max-w-[1240px] px-4 pb-12 sm:px-6 lg:px-10">
          <blockquote className="font-head max-w-4xl text-[clamp(34px,6.5vw,88px)] leading-[0.95]">«{quote}»</blockquote>
          <div className="mt-5 font-mono text-[12px] uppercase tracking-[0.22em] text-muted">— {by}</div>
        </div>
      </div>
    </section>
  );
}
