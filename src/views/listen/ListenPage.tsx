"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "@/shared/api/client";
import type { CommentDTO, RatingsDTO } from "@/shared/api/types";
import { DEMO_DATA } from "@/shared/config/site";
import { BOT_LINES, BOT_NICKS, RELEASE_TITLE, TRACKS, type Track } from "@/shared/mocks/listen";
import { applyResult, guarded, openAuth, session } from "@/entities/session/model";
import { Button, Container, Kicker } from "@/shared/ui/kit";
import { IconCheck, IconDownload, IconFire, IconLock, IconPause, IconPlay } from "@/shared/ui/icons";
import { createTone } from "@/shared/lib/tone";
import { exportNodePng } from "@/shared/lib/exportPng";
import { toast } from "@/shared/ui/toast";

const BARS = 80;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Детерминированная «волна» трека */
function waveFor(id: string) {
  let x = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  return Array.from({ length: BARS }, (_, i) => {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    const env = 0.55 + 0.45 * Math.sin((i / BARS) * Math.PI);
    return Math.max(0.12, ((x % 1000) / 1000) * 0.6 * env + 0.25 * env);
  });
}

interface Kill {
  id: string;
  nick: string;
  score: number;
  trackNo: string;
  mine?: boolean;
}

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** Таймер до открытия закрытых треков (премьера по одному) */
function useNextOpen() {
  const [base] = useState(() => Date.now());
  const [now, setNow] = useState(base);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return (k: number) => Math.max(0, Math.round((base + k * 7 * 60_000 + 3 * 60_000 - now) / 1000));
}

export function ListenPage() {
  const me = session.use((s) => s.me);
  const [trackId, setTrackId] = useState("t03");
  const track = TRACKS.find((t) => t.id === trackId)!;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [sound, setSound] = useState(false);
  const [comments, setComments] = useState<CommentDTO[]>([]);
  const [local, setLocal] = useState<CommentDTO[]>([]);
  const [text, setText] = useState("");
  const [ratings, setRatings] = useState<RatingsDTO | null>(null);
  const [kills, setKills] = useState<Kill[]>([]);
  const [myScores, setMyScores] = useState<Record<string, number>>({});
  const [listened, setListened] = useState<Record<string, boolean>>({});
  const [fired, setFired] = useState<Record<string, boolean>>({});
  const tone = useRef(createTone(140));
  const storyRef = useRef<HTMLDivElement>(null);
  const nextOpen = useNextOpen();

  const wave = useMemo(() => waveFor(trackId), [trackId]);
  const progress = t / track.duration;
  const unlocked = progress >= 0.8 || !!myScores[trackId];

  /* данные */
  const loadComments = useCallback(() => {
    api.comments(trackId).then((r) => setComments(r.comments)).catch(() => {});
  }, [trackId]);

  useEffect(() => {
    loadComments();
    const p = setInterval(loadComments, 3000);
    return () => clearInterval(p);
  }, [loadComments]);

  useEffect(() => {
    api.ratings().then((r) => {
      setRatings(r);
      const real = r.killfeed.map((k, i) => ({
        id: "srv" + i + k.at,
        nick: k.nick,
        score: k.score,
        trackNo: TRACKS.find((x) => x.id === k.trackId)?.no ?? "??",
      }));
      // стартовые строки от «зрителей», чтобы лента не была пустой
      const seed = (DEMO_DATA ? [["tyumen_72", 10, "03"], ["masha_freerio", 9, "03"], ["dima_ekb", 8, "02"], ["arsen_krd", 10, "01"]].map(
        ([nick, score, trackNo], i) => ({ id: "seed" + i, nick: String(nick), score: Number(score), trackNo: String(trackNo) }),
      ) : []);
      setKills([...real, ...seed].slice(0, 8));
    }).catch(() => {});
  }, []);

  // прослушано/оценено из журнала
  useEffect(() => {
    if (!me) return;
    const l: Record<string, boolean> = {};
    for (const e of me.ledger) if (e.action === "listen") l[e.sourceId] = true;
    setListened((s) => ({ ...l, ...s }));
  }, [me]);

  /* воспроизведение по таймеру */
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((v) => {
        const nv = Math.min(track.duration, v + dt * speed);
        if (nv >= track.duration) setPlaying(false);
        return nv;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, track.duration]);

  useEffect(() => {
    if (playing && sound) tone.current.start();
    else tone.current.stop();
  }, [playing, sound]);
  useEffect(() => () => tone.current.stop(), []);

  /* 80% — засчитать прослушивание */
  useEffect(() => {
    if (progress < 0.8 || listened[trackId]) return;
    setListened((s) => ({ ...s, [trackId]: true }));
    if (session.get().me) {
      api.points({ action: "listen", sourceId: trackId }).then(applyResult).catch(() => {});
    }
    toast({ title: "Оценка открыта", sub: "Ты дослушал до 80%", tone: "plain" });
  }, [progress, trackId, listened]);

  /* моковые зрители — только в режиме показа */
  useEffect(() => {
    if (!DEMO_DATA) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (!alive) return;
      if (Math.random() < 0.6) {
        setLocal((s) => [
          ...s.slice(-40),
          {
            id: "bot" + Date.now(),
            trackId,
            second: Math.floor(tRef.current) + 1,
            nick: pick(BOT_NICKS),
            text: pick(BOT_LINES),
            author: false,
            fires: Math.floor(Math.random() * 6),
            createdAt: new Date().toISOString(),
          },
        ]);
      } else {
        const tr = pick(TRACKS.filter((x) => !x.clubOnly).slice(0, 3));
        setKills((k) => [
          { id: "b" + Date.now(), nick: pick(BOT_NICKS), score: pick([7, 8, 8, 9, 9, 10, 10, 10, 6]), trackNo: tr.no },
          ...k,
        ].slice(0, 8));
      }
      timer = setTimeout(tick, 3000 + Math.random() * 3000);
    };
    timer = setTimeout(tick, 2500);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [trackId]);
  const tRef = useRef(0);
  tRef.current = t;

  const all = useMemo(() => [...comments, ...local.filter((c) => c.trackId === trackId)], [comments, local, trackId]);
  // окно видимости пузыря ~4–5 реальных секунд при любой скорости
  const win = 4.5 * Math.max(1, speed * 0.75);
  const visible = all.filter((c) => c.second <= t && c.second > t - win).slice(-5);

  function switchTrack(tr: Track) {
    if (tr.clubOnly && !me) {
      openAuth("Трек 0 — только для клуба");
      return;
    }
    setTrackId(tr.id);
    setT(0);
    setPlaying(false);
    setLocal([]);
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    const second = Math.floor(t);
    const r = await guarded(() => api.comment({ trackId, second, text: body }), "Комментировать могут свои");
    if (r) {
      setText("");
      setComments((s) => [...s, r.comment]);
      // чтобы свой пузырь всплыл сразу, если стоим на паузе
      if (!playing) setT((v) => Math.max(v, second + 0.01));
      toast({ title: "Комментарий на " + mmss(second), sub: "Его уже видят все в комнате", tone: "plain" });
    }
  }

  async function rate(score: number) {
    const r = await guarded(() => api.rate(trackId, score), "Оценивать могут свои");
    if (r) {
      applyResult(r);
      setRatings(r.ratings);
      setMyScores((s) => ({ ...s, [trackId]: score }));
      setKills((k) => [{ id: "me" + Date.now(), nick: r.me.user.nick, score, trackNo: track.no, mine: true }, ...k].slice(0, 8));
    }
  }

  async function fire(c: CommentDTO) {
    if (fired[c.id] || c.id.startsWith("bot")) return;
    const r = await guarded(() => api.vote("fire", c.id), "Огоньки ставят свои");
    if (r) {
      applyResult(r);
      setFired((s) => ({ ...s, [c.id]: true }));
      setComments((s) => s.map((x) => (x.id === c.id ? { ...x, fires: x.fires + 1 } : x)));
    }
  }

  function seek(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setT(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * track.duration);
  }

  const myScore = myScores[trackId];
  const hall = ratings?.tracks[trackId];
  const openTracks = ["t00", "t01", "t02", "t03"];

  return (
    <div className="pb-10">
      <Container className="pt-10 sm:pt-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Kicker>Комната прослушивания · {RELEASE_TITLE}</Kicker>
            <h1 className="font-head mt-3 text-[clamp(44px,9vw,120px)] leading-[0.86]">
              {track.title}
            </h1>
            <p className="mt-3 max-w-lg text-[14px] text-muted">
              Демо премьеры без звука: прав на музыку пока нет. Таймлайн «играет» по таймеру, можно включить синтезированный тон.
            </p>
          </div>
          {/* Killfeed */}
          <div className="w-full max-w-[340px] self-end lg:self-auto" aria-label="Оценки в реальном времени">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">Killfeed</div>
            <ul className="space-y-1">
              <AnimatePresence initial={false}>
                {kills.slice(0, 5).map((k) => (
                  <motion.li
                    key={k.id}
                    layout
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className={
                      "flex items-center justify-end gap-2 px-2 py-1 font-mono text-[12px] " +
                      (k.mine ? "border border-signal bg-signal/20" : "bg-black/50")
                    }
                  >
                    <span className={k.mine ? "text-white" : "text-[#9fc6ff]"}>{k.nick}</span>
                    <span className="text-white">[{k.score}]</span>
                    <span className="text-[#ffb4b4]">Трек {k.trackNo}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </div>

        {/* Плеер */}
        <div className="mt-10 border border-line bg-surface p-4 sm:p-8">
          <div className="relative h-40 sm:h-48">
            {/* пузыри */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[96px] sm:h-[120px]">
              <AnimatePresence>
                {visible.map((c, i) => {
                  const pct = Math.min(88, Math.max(2, (c.second / track.duration) * 100));
                  return (
                    <motion.div
                      key={c.id}
                      initial={{ opacity: 0, y: 14, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ type: "spring", stiffness: 400, damping: 28 }}
                      className={
                        "pointer-events-auto absolute max-w-[220px] px-3 py-2 text-[13px] leading-snug shadow-lg " +
                        (c.author ? "bg-signal text-white" : "border border-line bg-bg text-text")
                      }
                      style={{ left: `${pct}%`, top: (i % 3) * 30, transform: "translateX(-10%)" }}
                    >
                      <div className="mb-0.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] opacity-80">
                        {c.author && <span className="bg-white px-1 font-bold text-signal">OG</span>}
                        <span>{c.nick}</span>
                        <span>· {mmss(c.second)}</span>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <span>{c.text}</span>
                        {!c.author && (
                          <button
                            onClick={() => fire(c)}
                            className={"-m-2 flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-0.5 font-mono text-[11px] " + (fired[c.id] ? "text-accent" : "text-muted hover:text-accent")}
                            aria-label="Огонёк"
                          >
                            <IconFire width={14} height={14} />
                            {c.fires}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
            {/* волна */}
            <div
              className="absolute inset-x-0 bottom-0 flex h-[56px] cursor-pointer items-end gap-[2px] sm:h-[72px]"
              onClick={seek}
              role="slider"
              aria-label="Позиция трека"
              aria-valuemin={0}
              aria-valuemax={track.duration}
              aria-valuenow={Math.floor(t)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") setT((v) => Math.min(track.duration, v + 5));
                if (e.key === "ArrowLeft") setT((v) => Math.max(0, v - 5));
              }}
            >
              {wave.map((h, i) => {
                const passed = i / BARS < progress;
                return (
                  <div
                    key={i}
                    className={"flex-1 transition-colors duration-150 " + (passed ? "bg-accent" : "bg-line")}
                    style={{ height: `${Math.round(h * 1000) / 10}%` }}
                  />
                );
              })}
              {/* метки комментариев автора */}
              {all.filter((c) => c.author).map((c) => (
                <span key={"m" + c.id} className="absolute -bottom-2 h-1.5 w-1.5 -translate-x-1/2 bg-signal" style={{ left: `${(c.second / track.duration) * 100}%` }} />
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                if (t >= track.duration) setT(0);
                setPlaying((p) => !p);
              }}
              data-demo="listen-play"
              className="flex h-14 w-14 items-center justify-center bg-accent text-on-accent"
              aria-label={playing ? "Пауза" : "Играть"}
            >
              {playing ? <IconPause /> : <IconPlay />}
            </button>
            <div className="font-mono text-[14px] tabular-nums">
              {mmss(t)} <span className="text-muted">/ {mmss(track.duration)}</span>
            </div>
            <div className="ml-auto flex items-center gap-1">
              {[1, 4, 8].map((s) => (
                <button
                  key={s}
                  data-demo={`speed-${s}`}
                  onClick={() => setSpeed(s)}
                  className={"min-h-11 min-w-11 border px-2 font-mono text-[12px] " + (speed === s ? "border-accent text-accent" : "border-line text-muted")}
                  aria-pressed={speed === s}
                >
                  ×{s}
                </button>
              ))}
              <button
                onClick={() => setSound((v) => !v)}
                className={"min-h-11 border px-3 font-mono text-[11px] uppercase tracking-[0.1em] " + (sound ? "border-accent text-accent" : "border-line text-muted")}
                aria-pressed={sound}
              >
                {sound ? "Тон вкл" : "Тишина"}
              </button>
            </div>
          </div>

          <form onSubmit={send} className="mt-5 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="cmt" className="sr-only">Комментарий</label>
            <input
              id="cmt"
              data-demo="comment-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={140}
              placeholder={`Комментарий на ${mmss(t)}`}
              className="min-h-12 flex-1 border border-line bg-bg px-4 text-[15px] outline-none placeholder:text-muted focus:border-accent"
            />
            <Button type="submit" data-demo="comment-send">Прикрепить к {mmss(t)}</Button>
          </form>
        </div>

        {/* Оценка */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="border border-line p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <Kicker>Оценка трека</Kicker>
              {!unlocked && (
                <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  <IconLock width={14} height={14} /> откроется на 80%
                </span>
              )}
            </div>
            <div className="mt-4 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  disabled={!unlocked || !!myScore}
                  onClick={() => rate(n)}
                  data-demo={`rate-${n}`}
                  className={
                    "flex min-h-12 items-center justify-center border font-unb text-[16px] font-bold transition-colors disabled:cursor-not-allowed " +
                    (myScore === n
                      ? "border-accent bg-accent text-on-accent"
                      : unlocked && !myScore
                        ? "border-line hover:border-accent hover:text-accent"
                        : "border-line text-muted/50")
                  }
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="mt-3 h-1 bg-line">
              <div className="h-full bg-accent" style={{ width: `${Math.min(100, (progress / 0.8) * 100)}%` }} />
            </div>
          </div>

          {/* Финал */}
          <AnimatePresence mode="wait">
            {myScore && hall ? (
              <motion.div key="final" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border border-accent p-5 sm:p-7">
                <Kicker>Твоя оценка против зала</Kicker>
                <div className="mt-4 flex items-end gap-6">
                  <div>
                    <div className="font-head text-[64px] leading-none text-accent">{myScore}</div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">ты</div>
                  </div>
                  <div className="pb-3 font-mono text-[20px] text-muted">vs</div>
                  <div>
                    <div className="font-head text-[64px] leading-none">{hall.score.toFixed(1)}</div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">зал · {hall.n} оценок</div>
                  </div>
                </div>
                <p className="mt-3 text-[13px] text-muted">
                  {myScore >= hall.score ? "Ты щедрее зала." : "Зал щедрее тебя."} Рейтинг зала — сглаженное среднее (C = 30).
                </p>
                <Button
                  variant="line"
                  className="mt-4"
                  onClick={() => storyRef.current && exportNodePng(storyRef.current, `ogbuda-${track.no}-story.png`)}
                >
                  <IconDownload width={18} height={18} /> Карточка для сторис
                </Button>
                {/* карточка для сторис (9:16) */}
                <div className="pointer-events-none fixed -left-[9999px] top-0" aria-hidden>
                  <div ref={storyRef} className="flex h-[640px] w-[360px] flex-col justify-between bg-bg p-8 text-text">
                    <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">{RELEASE_TITLE}</div>
                    <div>
                      <div className="font-head text-[44px] leading-none">{track.title}</div>
                      <div className="mt-8 flex items-end gap-5">
                        <div className="font-head text-[110px] leading-none text-accent">{myScore}</div>
                        <div className="pb-4 font-mono text-[12px] uppercase tracking-[0.16em] text-muted">
                          моя оценка
                          <br />
                          зал {hall.score.toFixed(1)}
                        </div>
                      </div>
                    </div>
                    <div className="font-unb text-[22px] font-black uppercase">
                      OG<span className="text-accent">BUDA</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="hint" className="border border-line p-5 text-[14px] text-muted sm:p-7">
                <Kicker>Как это работает</Kicker>
                <ul className="mt-4 space-y-2">
                  <li>— Комментарии всплывают на своей секунде.</li>
                  <li>— <span className="text-signal">Красные пузыри с OG</span> — заметки артиста на таймлайне.</li>
                  <li>— Дослушал до 80% — +10 и открыта оценка, оценил — +5.</li>
                  <li>— 10 огоньков на твоём комментарии — +20.</li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Треклист */}
        <div className="mt-10">
          <Kicker>Треклист премьеры</Kicker>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {TRACKS.map((tr, i) => {
              const isOpen = openTracks.includes(tr.id);
              const cur = tr.id === trackId;
              const done = listened[tr.id] && !cur;
              const lockedIdx = i - openTracks.length + 1;
              const secs = isOpen ? 0 : nextOpen(lockedIdx);
              return (
                <li key={tr.id}>
                  <button
                    disabled={!isOpen}
                    onClick={() => switchTrack(tr)}
                    className={"grid min-h-14 w-full grid-cols-[3rem_1fr_auto] items-center gap-3 px-2 text-left transition-colors disabled:cursor-not-allowed " + (cur ? "bg-surface" : isOpen ? "hover:bg-surface" : "")}
                  >
                    <span className={"font-mono text-[13px] " + (cur ? "text-accent" : "text-muted")}>{tr.no}</span>
                    <span className={"text-[15px] " + (isOpen ? "" : "text-muted")}>
                      {tr.title}
                      {tr.clubOnly && (
                        <span className="ml-2 border border-accent px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent">только клуб</span>
                      )}
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em]">
                      {cur ? (
                        <span className="text-accent">▶ сейчас</span>
                      ) : done ? (
                        <span className="flex items-center gap-1 text-muted"><IconCheck width={14} height={14} /> прослушан</span>
                      ) : isOpen ? (
                        tr.clubOnly && !me ? (<span className="flex items-center gap-1 text-muted"><IconLock width={14} height={14} /> клуб</span>) : <span className="text-muted">{mmss(tr.duration)}</span>
                      ) : (
                        <span className="flex items-center gap-1 text-muted"><IconLock width={14} height={14} /> закрыт · {mmss(secs)}</span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[12px] text-muted">
            Трек 0 — отсылка: для POX VAWË 0.5 Буда хотел начать треклист с нуля, но площадки этого не позволили. Здесь можно.
          </p>
        </div>
      </Container>
    </div>
  );
}
