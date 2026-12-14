"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/shared/api/client";
import type { CityDTO, CommentDTO, RatingsDTO } from "@/shared/api/types";
import { TRACKS } from "@/shared/mocks/listen";
import { RussiaMap } from "@/widgets/russia-map/RussiaMap";
import { Button, Container, fmt, Kicker } from "@/shared/ui/kit";
import { IconSend } from "@/shared/ui/icons";
import { toast } from "@/shared/ui/toast";

const ROWS = [
  ["Куда везти тур", "Догадки по комментам и директ", "Карта спроса: голоса по городам, столица сезона"],
  ["Продажа билетов", "Анонс в соцсетях, кто успел", "Ранний доступ для клуба, бонусы за покупку через сайт"],
  ["Что выпустить синглом", "Интуиция и реакция близких", "Доска демок: голосуют самые вовлечённые"],
  ["Контент для соцсетей", "Команда ищет, что зашло", "Пики комментариев по секундам и карточки для сторис"],
  ["Связь с фанатами", "Посты в канале теряются в ленте", "Пейджер: адресные сообщения по городам и рангам"],
  ["Движ между релизами", "Тишина до следующего альбома", "Ранги, сходки, 1000 Freestyle, трансферы"],
];

const SEGMENTS = ["Все Родные", "Тюмень", "Бригадиры и выше", "Купили билет · Москва"];

export function ArtistPage() {
  const [cities, setCities] = useState<CityDTO[]>([]);
  const [ratings, setRatings] = useState<RatingsDTO | null>(null);
  const [comments, setComments] = useState<CommentDTO[]>([]);
  const [msg, setMsg] = useState("Родные, сегодня в 21:00 премьера. Комната прослушивания открыта.");
  const [seg, setSeg] = useState(SEGMENTS[0]);

  useEffect(() => {
    api.cities().then((r) => setCities(r.cities)).catch(() => {});
    api.ratings().then(setRatings).catch(() => {});
    api.comments("t03").then((r) => setComments(r.comments)).catch(() => {});
  }, []);

  // плотность комментариев по 5-секундным окнам
  const track = TRACKS.find((t) => t.id === "t03")!;
  const buckets = useMemo(() => {
    const n = Math.ceil(track.duration / 5);
    const b = Array(n).fill(0) as number[];
    for (const c of comments) b[Math.min(n - 1, Math.floor(c.second / 5))] += 1 + c.fires / 8;
    return b;
  }, [comments, track.duration]);
  const peak = buckets.indexOf(Math.max(...buckets));
  const maxB = Math.max(1, ...buckets);

  const sorted = TRACKS.filter((t) => ratings?.tracks[t.id]?.n).sort((a, b) => (ratings!.tracks[b.id].score - ratings!.tracks[a.id].score));

  return (
    <>
      <Container className="pt-10 sm:pt-16">
        <Kicker>Для артиста и команды</Kicker>
        <h1 className="font-head mt-3 text-[clamp(40px,9vw,120px)] leading-[0.86]">Зачем это Буде</h1>

        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                <th className="border-b border-line py-3 pr-4 font-normal">Задача</th>
                <th className="border-b border-line py-3 pr-4 font-normal">Сейчас</th>
                <th className="border-b border-line py-3 font-normal text-accent">С сайтом</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([a, b, c]) => (
                <tr key={a} className="align-top">
                  <td className="border-b border-line py-4 pr-4 text-[15px] font-semibold">{a}</td>
                  <td className="border-b border-line py-4 pr-4 text-[14px] text-muted">{b}</td>
                  <td className="border-b border-line py-4 text-[14px]">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10 bg-signal p-6 text-white sm:p-10">
          <div className="font-unb text-[clamp(24px,4vw,44px)] font-black uppercase leading-none">Что нужно от команды — почти ничего</div>
          <ul className="mt-6 grid gap-3 text-[15px] sm:grid-cols-3">
            <li>Даты и ссылки на билеты — раз в тур.</li>
            <li>Пара заметок к премьере — по желанию.</li>
            <li>Добро на голосования: демки, мерч, сетлист.</li>
          </ul>
        </div>
      </Container>

      <Container className="mt-24">
        <Kicker>Кабинет · мок</Kicker>
        <h2 className="font-head mt-3 text-[clamp(34px,7vw,84px)] leading-[0.92]">Пульт</h2>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Карта спроса</div>
            <RussiaMap cities={cities} />
          </div>
          <div className="border border-line p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Рейтинг треков · сглаженный</div>
            <ol className="mt-4 space-y-2">
              {sorted.map((t, i) => (
                <li key={t.id} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-2 text-[14px]">
                  <span className="font-mono text-[11px] text-muted">{i + 1}</span>
                  <span>{t.title}</span>
                  <span className="font-mono tabular-nums text-accent">{ratings!.tracks[t.id].score.toFixed(2)}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 text-[12px] text-muted">Средняя по всем трекам m = {ratings?.mean ?? "—"}</div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="border border-line p-5">
            <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              <span>Пики комментариев · Трек 03</span>
              <span className="text-accent">пик на {Math.floor((peak * 5) / 60)}:{String((peak * 5) % 60).padStart(2, "0")}</span>
            </div>
            <div className="mt-6 flex h-32 items-end gap-[3px]">
              {buckets.map((v, i) => (
                <div key={i} className={i === peak ? "flex-1 bg-accent" : "flex-1 bg-line"} style={{ height: `${Math.max(4, (v / maxB) * 100)}%` }} title={`${i * 5}с`} />
              ))}
            </div>
            <p className="mt-3 text-[13px] text-muted">Готовый тайм-код для нарезки в соцсети: тут Родные пишут чаще всего.</p>
          </div>

          <div className="border border-line p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Пейджер · уйдёт в Telegram</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {SEGMENTS.map((s) => (
                <button key={s} onClick={() => setSeg(s)} aria-pressed={seg === s} className={"min-h-11 border px-3 text-[12px] " + (seg === s ? "border-accent text-accent" : "border-line text-muted")}>
                  {s}
                </button>
              ))}
            </div>
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value.slice(0, 160))}
              rows={3}
              className="mt-4 w-full resize-none border border-line bg-[#b9c7a3] p-3 font-mono text-[14px] text-[#1a2210] outline-none focus:border-accent"
              aria-label="Текст сообщения"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="font-mono text-[11px] text-muted">{msg.length}/160</span>
              <Button onClick={() => toast({ title: "Пейджер отправлен (демо)", sub: `${seg} · ~${fmt(seg === SEGMENTS[0] ? 12480 : 1840)} получателей`, tone: "plain" })}>
                <IconSend width={18} height={18} /> Отправить
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
