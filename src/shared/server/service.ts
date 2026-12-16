import "server-only";
import { NextResponse } from "next/server";
import {
  applyAction,
  bayesRating,
  nextRank,
  totals,
  type ApplyInput,
  type LedgerEntry,
} from "@/features/points/model";
import { SEED_COMMENTS, SEED_RATINGS, TRACKS } from "@/shared/mocks/listen";
import { CITIES, SEED_CITY_VOTES as CITY_SEED } from "@/shared/mocks/tour";
import { DEMO_DATA } from "@/shared/config/site";

const SEED_CITY_VOTES: Record<string, number> = DEMO_DATA ? CITY_SEED : {};
import { DEMOS, MERCH_FRAMES } from "@/shared/mocks/demos";
import { repo, type UserRow } from "./repo";
import type { MeSnapshot, CommentDTO, RatingsDTO } from "@/shared/api/types";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

const uid = () => crypto.randomUUID();

/* ───────── профиль ───────── */

export async function meSnapshot(user: UserRow): Promise<MeSnapshot> {
  const ledger = await repo().ledger(user.id);
  const t = totals(ledger);
  const r = nextRank(t.authority);
  return {
    user: { id: user.id, nick: user.nick, city: user.city, albumTheme: user.albumTheme, isDemo: user.isDemo },
    authority: t.authority,
    chips: t.chips,
    rank: r.current.title,
    nextRank: r.next?.title ?? null,
    progress: r.progress,
    left: r.left,
    ledger: ledger.slice(-40).reverse(),
  };
}

/** Применяет действие через чистую функцию и пишет в БД (уникальный индекс страхует от гонок) */
export async function award(user: UserRow, input: Omit<ApplyInput, "makeId">): Promise<LedgerEntry[]> {
  const ledger = await repo().ledger(user.id);
  const res = applyAction(ledger, { ...input, makeId: uid });
  if (!res.ok) return [];
  return repo().insertLedger(user.id, res.entries);
}

export async function withMe(user: UserRow, awarded: LedgerEntry[], extra: Record<string, unknown> = {}) {
  return json({ ok: true, awarded, me: await meSnapshot(user), ...extra });
}

/* ───────── демо-аккаунт: Бригадир с историей на 1 620 ───────── */

export async function createDemoUser(): Promise<UserRow> {
  const nick = `rodnoy_${Math.floor(1000 + Math.random() * 9000)}`;
  const user = await repo().createUser({
    id: uid(),
    nick,
    passwordHash: null,
    city: "Тюмень",
    albumTheme: "szn",
    isDemo: true,
  });
  if (!user) return createDemoUser();
  const d = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();
  const e = (action: LedgerEntry["action"], authority: number, sourceId: string, daysAgo: number): LedgerEntry => ({
    id: uid(),
    action,
    authority,
    chips: authority,
    sourceId,
    createdAt: d(daysAgo),
  });
  const seed: LedgerEntry[] = [
    e("register", 50, "register", 300),
    e("concert_qr", 300, "c-tmn-2025-04", 240),
    e("ticket", 150, "c-tmn-2025-04", 250),
    e("concert_qr", 300, "c-ekb-2025-10", 60),
    e("ticket", 150, "c-ekb-2025-10", 70),
    e("meetup", 100, "meet-tmn-2025-06", 180),
    e("meetup", 100, "meet-ekb-2025-10", 59),
    e("referral", 100, "friend-1", 200),
    e("referral", 100, "friend-2", 120),
    e("referral", 100, "friend-3", 40),
    ...[1, 2, 3, 4, 5].map((i) => e("comment_fire", 20, `szn:c${i}`, 300 - i * 20)),
    ...["s1", "s2", "s3", "s4"].map((s, i) => e("rate", 5, `szn-${s}`, 290 - i)),
    ...[3, 5, 8, 11, 14, 17, 20, 23, 26, 29].map((ago) => e("daily", 5, d(ago).slice(0, 10), ago)),
  ];
  await repo().insertLedger(user.id, seed);
  return user;
}

/* ───────── города ───────── */

export function resolveCity(input: string) {
  const q = input.trim().toLowerCase().replace(/ё/g, "е");
  const found = CITIES.find(
    (c) => c.id === q || c.name.toLowerCase().replace(/ё/g, "е") === q || c.name.toLowerCase().startsWith(q),
  );
  return found ?? null;
}

export async function cityBoard() {
  const real = await repo().cityVotes();
  const ids = new Set([...Object.keys(SEED_CITY_VOTES), ...Object.keys(real)]);
  return [...ids]
    .map((id) => {
      const c = CITIES.find((x) => x.id === id);
      return {
        id,
        name: c?.name ?? id,
        lon: c?.lon ?? null,
        lat: c?.lat ?? null,
        votes: (SEED_CITY_VOTES[id] ?? 0) + (real[id] ?? 0),
      };
    })
    .sort((a, b) => b.votes - a.votes);
}

/* ───────── комментарии ───────── */

export async function commentsFor(trackId: string): Promise<CommentDTO[]> {
  const fires = await repo().pollCounts(`fire`);
  const seeded: CommentDTO[] = (DEMO_DATA ? SEED_COMMENTS : []).map((c, i) => ({ ...c, id: `s${i}`, fires: c.fires ?? 0 }))
    .filter((c) => c.trackId === trackId)
    .map((c) => ({
      id: c.id,
      trackId: c.trackId,
      second: c.second,
      nick: c.nick,
      text: c.text,
      author: !!c.author,
      fires: c.fires + (fires[c.id] ?? 0),
      createdAt: "2026-12-01T00:00:00.000Z",
    }));
  const real = (await repo().comments(trackId)).map((c) => ({
    id: c.id,
    trackId: c.trackId,
    second: c.second,
    nick: c.nick,
    text: c.text,
    author: c.author,
    fires: fires[c.id] ?? 0,
    createdAt: c.createdAt,
  }));
  return [...seeded, ...real].sort((a, b) => a.second - b.second);
}

/* ───────── оценки ───────── */

export async function ratingsBoard(): Promise<RatingsDTO> {
  const real = await repo().ratings();
  const stats: Record<string, { n: number; sum: number }> = {};
  for (const t of TRACKS) {
    const seed = DEMO_DATA ? (SEED_RATINGS[t.id] ?? []) : [];
    stats[t.id] = { n: seed.length, sum: seed.reduce((a, b) => a + b, 0) };
  }
  for (const r of real) {
    stats[r.trackId] ??= { n: 0, sum: 0 };
    stats[r.trackId].n++;
    stats[r.trackId].sum += r.score;
  }
  const all = Object.values(stats);
  const m = all.reduce((a, s) => a + s.sum, 0) / Math.max(1, all.reduce((a, s) => a + s.n, 0));
  const tracks = Object.fromEntries(
    Object.entries(stats).map(([id, s]) => [
      id,
      { n: s.n, avg: s.n ? s.sum / s.n : 0, score: Number(bayesRating(s.sum, s.n, m).toFixed(2)) },
    ]),
  );
  const killfeed = real.slice(0, 12).map((r) => ({
    nick: r.nick,
    score: r.score,
    trackId: r.trackId,
    at: r.createdAt,
  }));
  return { mean: Number(m.toFixed(2)), tracks, killfeed };
}

/* ───────── голосования ───────── */

export const POLLS = {
  merch: { max: 1, seed: Object.fromEntries(MERCH_FRAMES.map((f, i) => [f.id, [312, 540, 266, 198, 421][i]])) },
  setlist: { max: 3, seed: {} as Record<string, number> },
  want: { max: 99, seed: {} as Record<string, number> },
  demo: { max: 99, seed: Object.fromEntries(DEMOS.map((d) => [d.id, d.seedVotes])) },
  fire: { max: 9999, seed: {} as Record<string, number> },
} as const;

export type PollKey = keyof typeof POLLS;

export async function pollState(poll: PollKey, user: UserRow | null) {
  const real = await repo().pollCounts(poll);
  const seed = (DEMO_DATA ? POLLS[poll].seed : {}) as Record<string, number>;
  const ids = new Set([...Object.keys(seed), ...Object.keys(real)]);
  const counts = Object.fromEntries([...ids].map((id) => [id, (seed[id] ?? 0) + (real[id] ?? 0)]));
  const mine = user ? await repo().myPoll(poll, user.id) : [];
  return { counts, mine };
}

export { uid };
