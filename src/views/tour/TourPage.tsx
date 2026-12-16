"use client";
import Image from "@/shared/ui/Pic";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/shared/api/client";
import type { CityDTO } from "@/shared/api/types";
import { CITIES, SETLIST_POOL, TOUR, TOUR_SAMPLE, type TourDate } from "@/shared/mocks/tour";
import { DEMO_DATA } from "@/shared/config/site";
import { applyResult, guarded, session } from "@/entities/session/model";
import { RussiaMap } from "@/widgets/russia-map/RussiaMap";
import { CallCity } from "@/widgets/call-city/CallCity";
import { QuoteBand } from "@/widgets/quote-band/QuoteBand";
import { Button, Container, fmt, Kicker } from "@/shared/ui/kit";
import { IconCheck, IconCrown, IconLock, IconTicket } from "@/shared/ui/icons";
import { toast } from "@/shared/ui/toast";

export function TourPage() {
  const me = session.use((s) => s.me);
  const [cities, setCities] = useState<CityDTO[]>([]);
  const [want, setWant] = useState<{ counts: Record<string, number>; mine: string[] }>({ counts: {}, mine: [] });
  const [setlist, setSetlist] = useState<{ counts: Record<string, number>; mine: string[] }>({ counts: {}, mine: [] });

  const load = () => {
    api.cities().then((r) => setCities(r.cities)).catch(() => {});
    api.poll("want").then(setWant).catch(() => {});
    api.poll("setlist").then(setSetlist).catch(() => {});
  };
  useEffect(load, [me?.user.id]);

  // голоса за город = «позвали» + «хочу»
  const board = useMemo(() => {
    const map = new Map(cities.map((c) => [c.id, { ...c }]));
    for (const [id, n] of Object.entries(want.counts)) {
      const base = map.get(id) ?? (() => {
        const c = CITIES.find((x) => x.id === id);
        return { id, name: c?.name ?? id, lon: c?.lon ?? null, lat: c?.lat ?? null, votes: 0 };
      })();
      map.set(id, { ...base, votes: base.votes + n });
    }
    return [...map.values()].sort((a, b) => b.votes - a.votes);
  }, [cities, want]);

  async function wantCity(id: string) {
    const r = await guarded(() => api.vote("want", id), "Голосовать за города могут свои");
    if (r) {
      applyResult(r);
      setWant(r.poll);
      toast({ title: "Голос за город учтён", tone: "plain" });
    }
  }

  async function toggleTrack(name: string) {
    const on = setlist.mine.includes(name);
    if (!on && setlist.mine.length >= 3) {
      toast({ title: "Только 3 трека", sub: "Сними один, чтобы выбрать другой", tone: "plain" });
      return;
    }
    const r = await guarded(() => api.vote("setlist", name, on), "Сетлист собирают свои");
    if (r) setSetlist(r.poll);
  }

  async function ticket(id: string, early: boolean, url?: string) {
    if (url) window.open(url, "_blank", "noopener");
    if (early && me && me.authority < 300) {
      toast({ title: "Ранний доступ — с ранга Пехота", sub: "Нужно 300 Авторитета", tone: "plain" });
      return;
    }
    const r = await guarded(() => api.points({ action: "ticket", sourceId: id }), "Билеты с бонусом — для своих");
    if (r) {
      applyResult(r);
      if (r.duplicate) toast({ title: "Билет уже куплен", sub: "Бонус за этот концерт уже начислен", tone: "plain" });
    }
  }

  const row = (d: TourDate) => (
            <li key={d.id} className="grid gap-3 py-5 sm:grid-cols-[9rem_1fr_auto] sm:items-center">
              <div className="font-mono text-[14px] tabular-nums text-accent">{d.date}</div>
              <div>
                <div className="font-head text-[26px] leading-none">{d.city}</div>
                <div className="mt-1 text-[13px] text-muted">{d.venue}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                {d.status === "soldout" ? (
                  <span className="flex min-h-11 items-center border border-line px-4 font-mono text-[12px] uppercase tracking-[0.12em] text-muted">Солд-аут</span>
                ) : (
                  <>
                    {d.status === "early" && (
                      <Button variant="line" onClick={() => ticket(d.id, true, d.ticketUrl)}>
                        <IconLock width={16} height={16} /> Ранний доступ
                      </Button>
                    )}
                    <Button onClick={() => ticket(d.id, false, d.ticketUrl)}>
                      <IconTicket width={18} height={18} /> Билеты · +150
                    </Button>
                  </>
                )}
              </div>
            </li>);

  const top5 = board.slice(0, 5);
  const setTotal = Object.values(setlist.counts).reduce((a, b) => a + b, 0) || 1;

  return (
    <>
      <section className="relative h-[60vh] min-h-[380px] overflow-hidden">
        <Image src="/img/buda6.jpg" alt="OG Buda на сцене" fill priority sizes="100vw" className="object-cover object-[50%_25%]" style={{ filter: "var(--hero-filter)" }} />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--bg),transparent_70%)]" />
        <Container className="relative flex h-full flex-col justify-end pb-10">
          <Kicker>OG Buda Tour · сезон 26/27</Kicker>
          <h1 className="font-head mt-3 text-[clamp(56px,13vw,180px)] leading-[0.82]">Выезды</h1>
        </Container>
      </section>

      <Container className="mt-12">
        {TOUR.length > 0 ? (
          <DateList dates={TOUR} row={row} />
        ) : (
          <div className="border border-line bg-surface p-6 sm:p-10">
            <Kicker>Новые даты</Kicker>
            <p className="font-head mt-3 text-[clamp(32px,6vw,72px)] leading-[0.95]">Скоро объявим новые даты!</p>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
              Позови Буду в свой город — города-лидеры попадут в тур первыми. Паспорт ОПГ даёт ранний доступ к билетам, как только откроется продажа.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#call-city" className="inline-flex min-h-11 items-center bg-accent px-5 text-[12px] font-semibold uppercase tracking-[0.12em] text-on-accent hover:opacity-90">
                Позвать в свой город
              </a>
              <a href="mailto:booking@rndmcrew.com" className="inline-flex min-h-11 items-center border border-line px-5 text-[12px] font-semibold uppercase tracking-[0.12em] hover:border-accent">
                Организаторам: booking
              </a>
            </div>
          </div>
        )}
        {TOUR.length === 0 && DEMO_DATA && (
          <div className="mt-12">
            <Kicker>Пример · так будут выглядеть даты, когда тур объявят</Kicker>
            <DateList dates={TOUR_SAMPLE} row={row} className="mt-4 opacity-80" />
          </div>
        )}
      </Container>

      <Container className="mt-24">
        <Kicker>Делёжка районов</Kicker>
        <h2 className="font-head mt-3 text-[clamp(34px,7vw,84px)] leading-[0.92]">Куда везти тур</h2>
        <p className="mt-3 max-w-xl text-[14px] text-muted">Чем больше голосов, тем крупнее точка. Город-лидер сезона получает корону — «столицу ОПГ» и выезд в первую очередь.</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr] [&>*]:min-w-0">
          <RussiaMap cities={board} />
          <div className="border border-line p-5">
            <Kicker>Топ-5 сезона</Kicker>
            <ol className="mt-4 space-y-1">
              {top5.map((c, i) => (
                <li key={c.id} className="grid min-h-12 grid-cols-[2rem_1fr_auto_auto] items-center gap-2">
                  <span className="font-mono text-[12px] text-muted">{i === 0 ? <IconCrown width={18} height={18} className="text-accent" /> : `0${i + 1}`}</span>
                  <span className="text-[15px]">{c.name}</span>
                  <span className="font-mono text-[12px] tabular-nums text-muted">{fmt(c.votes)}</span>
                  <button
                    onClick={() => wantCity(c.id)}
                    disabled={want.mine.includes(c.id)}
                    className="flex min-h-11 min-w-16 items-center justify-center gap-1 border border-line px-2 text-[12px] font-semibold uppercase tracking-[0.08em] hover:border-accent disabled:border-accent disabled:text-accent"
                  >
                    {want.mine.includes(c.id) ? <IconCheck width={14} height={14} /> : null}
                    Хочу
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
          <CallCity />
          <div className="border border-line p-5 sm:p-7">
            <Kicker>Сетлист · выбери 3 трека · {setlist.mine.length}/3</Kicker>
            <ul className="mt-4 space-y-1.5">
              {SETLIST_POOL.map((s) => {
                const on = setlist.mine.includes(s);
                const pct = ((setlist.counts[s] ?? 0) / setTotal) * 100;
                return (
                  <li key={s}>
                    <button
                      onClick={() => toggleTrack(s)}
                      aria-pressed={on}
                      className={"relative flex min-h-11 w-full items-center justify-between overflow-hidden border px-3 text-left text-[14px] " + (on ? "border-accent" : "border-line hover:border-muted")}
                    >
                      <span className="absolute inset-y-0 left-0 bg-accent/15" style={{ width: `${pct}%` }} />
                      <span className="relative flex items-center gap-2">
                        {on && <IconCheck width={14} height={14} className="text-accent" />}
                        {s}
                      </span>
                      <span className="relative font-mono text-[11px] text-muted">{setlist.counts[s] ?? 0}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>

      <div className="mt-24">
        <QuoteBand src="/img/buda5.jpg" quote="СХОДКА" by="после каждого концерта · +100 к Авторитету" position="50% 20%" />
      </div>
    </>
  );
}

function DateList({ dates, row, className = "" }: { dates: TourDate[]; row: (d: TourDate) => React.ReactNode; className?: string }) {
  return <ul className={"divide-y divide-line border-y border-line " + className}>{dates.map(row)}</ul>;
}
