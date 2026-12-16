"use client";
import { DEMO_DATA } from "@/shared/config/site";
import { useEffect, useRef, useState } from "react";
import { api } from "@/shared/api/client";
import { DEMO_COLUMNS, DEMOS } from "@/shared/mocks/demos";
import { applyResult, guarded, session } from "@/entities/session/model";
import { canVoteDemos } from "@/features/points/model";
import { createTone } from "@/shared/lib/tone";
import { Container, fmt, Kicker } from "@/shared/ui/kit";
import { IconCheck, IconLock, IconPause, IconPlay } from "@/shared/ui/icons";

const CLIP = 30;

export function DemoBoardPage() {
  const me = session.use((s) => s.me);
  const [poll, setPoll] = useState<{ counts: Record<string, number>; mine: string[] }>({ counts: {}, mine: [] });
  const [playing, setPlaying] = useState<string | null>(null);
  const [pos, setPos] = useState(0);
  const tone = useRef<ReturnType<typeof createTone> | null>(null);

  useEffect(() => {
    api.poll("demo").then(setPoll).catch(() => {});
  }, [me?.user.id]);

  useEffect(() => {
    if (!playing) return;
    const d = DEMOS.find((x) => x.id === playing)!;
    tone.current = createTone(d.bpm);
    tone.current.start();
    const started = Date.now();
    const iv = setInterval(() => {
      const s = (Date.now() - started) / 1000;
      setPos(s);
      if (s >= CLIP) setPlaying(null);
    }, 200);
    return () => {
      clearInterval(iv);
      tone.current?.stop();
      setPos(0);
    };
  }, [playing]);

  const allowed = me ? canVoteDemos(me.authority) : false;

  async function vote(id: string) {
    const r = await guarded(() => api.vote("demo", id), "Голосовать по демкам могут Бригадиры и выше");
    if (r) {
      applyResult(r);
      setPoll(r.poll);
    }
  }

  return (
    <Container className="pt-10 sm:pt-16">
      <Kicker>Доска демок · голосуют Бригадиры и выше</Kicker>
      <h1 className="font-head mt-3 text-[clamp(44px,10vw,140px)] leading-[0.85]">Демки</h1>
      <p className="mt-4 max-w-xl text-[15px] text-muted">
        Что доделать, что выпустить синглом, а что убрать в стол. 30-секундные заглушки вместо настоящих демок.
      </p>

      <div className="whiteboard mt-10 p-4 sm:p-8">
        <div className="grid gap-6 md:grid-cols-3">
          {DEMO_COLUMNS.map((col) => (
            <div key={col.key}>
              <div className="marker border-b-2 border-[#1b1b1b] pb-1 text-[34px] leading-none text-[#1b1b1b]">{col.title}</div>
              <div className="mt-4 space-y-3">
                {DEMOS.filter((d) => d.column === col.key).map((d, i) => {
                  const on = playing === d.id;
                  const voted = poll.mine.includes(d.id);
                  return (
                    <div
                      key={d.id}
                      className="relative bg-[#fff8b8] p-4 text-[#1b1b1b] shadow-[0_8px_18px_-8px_rgba(0,0,0,.45)]"
                      style={{ transform: `rotate(${[-1.5, 1, -0.6, 1.4][i % 4]}deg)` }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-mono text-[13px] font-bold">{d.title}</div>
                          <div className="marker mt-1 text-[18px] leading-tight text-[#2b4fd1]">{d.note}</div>
                        </div>
                        <button
                          onClick={() => setPlaying(on ? null : d.id)}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#1b1b1b]"
                          aria-label={on ? "Стоп" : "Слушать 30 секунд"}
                        >
                          {on ? <IconPause width={18} height={18} /> : <IconPlay width={18} height={18} />}
                        </button>
                      </div>
                      <div className="mt-3 h-1 bg-black/10">
                        <div className="h-full bg-[#1b1b1b]" style={{ width: on ? `${(pos / CLIP) * 100}%` : 0 }} />
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-mono text-[11px]">{d.bpm} BPM · {fmt(poll.counts[d.id] ?? (DEMO_DATA ? d.seedVotes : 0))} голосов</span>
                        {allowed ? (
                          <button
                            onClick={() => vote(d.id)}
                            disabled={voted}
                            className={"flex min-h-11 items-center gap-1 px-3 text-[12px] font-bold uppercase tracking-[0.08em] " + (voted ? "text-signal" : "bg-[#1b1b1b] text-white")}
                          >
                            {voted ? (<><IconCheck width={14} height={14} /> голос</>) : "Голос · +5"}
                          </button>
                        ) : (
                          <span className="flex items-center gap-1 font-mono text-[11px] text-[#666]" title="Нужно 1 500 Авторитета">
                            <IconLock width={14} height={14} /> нужно 1 500 Авторитета
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}
