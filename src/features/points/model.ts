/**
 * Игровая логика очков. Чистые функции без зависимостей: одинаково работают
 * на клиенте, в Route Handlers Next.js и (потом) в сервисе NestJS.
 */

export type PointAction =
  | "concert_qr"
  | "ticket"
  | "meetup"
  | "referral"
  | "call_city"
  | "register"
  | "comment_fire"
  | "listen"
  | "rate"
  | "demo_vote"
  | "daily"
  | "daily_streak"
  | "transfer"
  | "freestyle"
  | "seed";

export interface LedgerEntry {
  id: string;
  action: PointAction;
  authority: number;
  chips: number;
  sourceId: string;
  createdAt: string; // ISO
}

type Window = "season" | "week" | "release" | "none";

interface ActionRule {
  label: string;
  authority: number;
  /** Сколько раз можно за окно. undefined — ограничение только уникальностью (action, sourceId) */
  cap?: number;
  window?: Window;
}

export const RULES: Record<PointAction, ActionRule> = {
  concert_qr: { label: "Пришёл на концерт", authority: 300 },
  ticket: { label: "Билет через сайт", authority: 150 },
  meetup: { label: "Сходка", authority: 100 },
  referral: { label: "Привёл друга", authority: 100, cap: 20, window: "season" },
  call_city: { label: "Позвал в свой город", authority: 50, cap: 1, window: "season" },
  register: { label: "Регистрация и паспорт", authority: 50 },
  comment_fire: { label: "10 огоньков на комментарии", authority: 20, cap: 5, window: "release" },
  listen: { label: "Прослушал трек", authority: 10 },
  rate: { label: "Оценил трек", authority: 5 },
  demo_vote: { label: "Голос на доске демок", authority: 5, cap: 20, window: "week" },
  daily: { label: "Отметился за день", authority: 5 },
  daily_streak: { label: "7 дней подряд", authority: 30 },
  transfer: { label: "Угадал трансфер", authority: 200 },
  freestyle: { label: "1000 Freestyle", authority: 30 },
  seed: { label: "Стартовый баланс", authority: 0 },
};

export const RANKS = [
  { key: "new", title: "Новенький", min: 0 },
  { key: "infantry", title: "Пехота", min: 300 },
  { key: "brigadier", title: "Бригадир", min: 1500 },
  { key: "authority", title: "Авторитет", min: 5000 },
  { key: "og", title: "OG", min: 10000 },
] as const;

export type RankKey = (typeof RANKS)[number]["key"];

export const SEASON = "2026-27";

export interface ApplyInput {
  action: PointAction;
  sourceId: string;
  now?: Date;
  /** Для окна "release": к какому релизу относится действие */
  releaseId?: string;
  /** Для трансфера: ставка в Фишках; для фристайла: место (1 — победа, ≤10 — топ-10) */
  stake?: number;
  place?: number;
  /** Генератор id (по умолчанию — случайный) */
  makeId?: () => string;
}

export type ApplyResult =
  | { ok: true; entries: LedgerEntry[] }
  | { ok: false; reason: "duplicate" | "cap" | "unknown" };

const rid = () =>
  (typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2)) as string;

export const dayKey = (d: Date) => d.toISOString().slice(0, 10);

/** Начало ISO-недели (понедельник, UTC) */
export function weekKey(d: Date): string {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = (x.getUTCDay() + 6) % 7;
  x.setUTCDate(x.getUTCDate() - dow);
  return dayKey(x);
}

/** Ключ окна, к которому относится запись. sourceId в формате "<release>:<rest>" для release-окна */
function windowKey(w: Window, entry: { sourceId: string; createdAt: string }, releaseId?: string): string {
  if (w === "season") return SEASON;
  if (w === "week") return weekKey(new Date(entry.createdAt));
  if (w === "release") return releaseId ?? entry.sourceId.split(":")[0];
  return "*";
}

export function hasEntry(ledger: LedgerEntry[], action: PointAction, sourceId: string) {
  return ledger.some((e) => e.action === action && e.sourceId === sourceId);
}

/** Сколько очков даёт действие с учётом особых правил */
export function rewardFor(input: ApplyInput): { authority: number; chips: number } {
  const base = RULES[input.action]?.authority ?? 0;
  if (input.action === "transfer") {
    const stake = Math.max(0, Math.floor(input.stake ?? 0));
    return { authority: base, chips: base + stake * 3 };
  }
  if (input.action === "freestyle") {
    const place = input.place ?? 0;
    const v = place === 1 ? 2000 : place > 0 && place <= 10 ? 500 : 30;
    return { authority: v, chips: v };
  }
  return { authority: base, chips: base };
}

/**
 * Пытается применить действие к журналу. Не мутирует журнал.
 * Гарантии: пара (action, sourceId) уникальна; соблюдаются лимиты окна.
 */
export function applyAction(ledger: LedgerEntry[], input: ApplyInput): ApplyResult {
  const rule = RULES[input.action];
  if (!rule || input.action === "seed") return { ok: false, reason: "unknown" };
  const now = input.now ?? new Date();
  const makeId = input.makeId ?? rid;
  const sourceId =
    rule.window === "release" && input.releaseId && !input.sourceId.startsWith(input.releaseId + ":")
      ? `${input.releaseId}:${input.sourceId}`
      : input.sourceId;

  if (hasEntry(ledger, input.action, sourceId)) return { ok: false, reason: "duplicate" };

  if (rule.cap !== undefined && rule.window) {
    const probe = { sourceId, createdAt: now.toISOString() };
    const key = windowKey(rule.window, probe, input.releaseId);
    const used = ledger.filter(
      (e) => e.action === input.action && windowKey(rule.window!, e, undefined) === key,
    ).length;
    if (used >= rule.cap) return { ok: false, reason: "cap" };
  }

  const { authority, chips } = rewardFor(input);
  const entries: LedgerEntry[] = [
    { id: makeId(), action: input.action, authority, chips, sourceId, createdAt: now.toISOString() },
  ];

  // Бонус за 7 дней подряд
  if (input.action === "daily") {
    const days = new Set(ledger.filter((e) => e.action === "daily").map((e) => e.sourceId));
    days.add(sourceId);
    let streak = 0;
    const d = new Date(sourceId + "T00:00:00Z");
    while (days.has(dayKey(d))) {
      streak++;
      d.setUTCDate(d.getUTCDate() - 1);
    }
    if (streak > 0 && streak % 7 === 0 && !hasEntry(ledger, "daily_streak", sourceId)) {
      entries.push({
        id: makeId(),
        action: "daily_streak",
        authority: RULES.daily_streak.authority,
        chips: RULES.daily_streak.authority,
        sourceId,
        createdAt: now.toISOString(),
      });
    }
  }
  return { ok: true, entries };
}

export function totals(ledger: LedgerEntry[]) {
  return ledger.reduce(
    (acc, e) => ({ authority: acc.authority + e.authority, chips: acc.chips + e.chips }),
    { authority: 0, chips: 0 },
  );
}

/** OG — только для топ-50 сезона и от 10 000 Авторитета */
export function rankFor(authority: number, seasonPlace?: number) {
  let r: (typeof RANKS)[number] = RANKS[0];
  for (const x of RANKS) {
    if (authority < x.min) break;
    if (x.key === "og" && !(seasonPlace !== undefined && seasonPlace <= 50)) break;
    r = x;
  }
  return r;
}

export function nextRank(authority: number, seasonPlace?: number) {
  const cur = rankFor(authority, seasonPlace);
  const idx = RANKS.findIndex((r) => r.key === cur.key);
  const next = RANKS[idx + 1];
  if (!next) return { current: cur, next: null, progress: 1, left: 0 };
  const span = next.min - cur.min;
  return {
    current: cur,
    next,
    progress: Math.min(1, Math.max(0, (authority - cur.min) / span)),
    left: Math.max(0, next.min - authority),
  };
}

export function canVoteDemos(authority: number) {
  return authority >= 1500;
}

/** Сглаженный рейтинг: (C*m + Σx) / (C + n) */
export function bayesRating(sum: number, n: number, globalMean: number, C = 30) {
  return (C * globalMean + sum) / (C + n);
}
