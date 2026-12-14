import { describe, expect, it } from "vitest";
import {
  applyAction,
  bayesRating,
  canVoteDemos,
  nextRank,
  rankFor,
  totals,
  weekKey,
  type LedgerEntry,
} from "./model";

let n = 0;
const makeId = () => `id${++n}`;
const run = (ledger: LedgerEntry[], ...args: Parameters<typeof applyAction>[1][]) => {
  const out = [...ledger];
  const results = args.map((a) => {
    const r = applyAction(out, { makeId, ...a });
    if (r.ok) out.push(...r.entries);
    return r;
  });
  return { ledger: out, results };
};

describe("applyAction — идемпотентность", () => {
  it("не начисляет дважды за одну и ту же пару (action, sourceId)", () => {
    const { ledger, results } = run(
      [],
      { action: "concert_qr", sourceId: "msk-2027-03-01" },
      { action: "concert_qr", sourceId: "msk-2027-03-01" },
    );
    expect(results[0].ok).toBe(true);
    expect(results[1]).toEqual({ ok: false, reason: "duplicate" });
    expect(totals(ledger).authority).toBe(300);
  });

  it("регистрация — ровно один раз", () => {
    const { ledger } = run([], { action: "register", sourceId: "register" }, { action: "register", sourceId: "register" });
    expect(ledger).toHaveLength(1);
    expect(totals(ledger).authority).toBe(50);
  });

  it("прослушивание и оценка — один раз на трек", () => {
    const { ledger } = run(
      [],
      { action: "listen", sourceId: "t1" },
      { action: "listen", sourceId: "t1" },
      { action: "listen", sourceId: "t2" },
      { action: "rate", sourceId: "t1" },
      { action: "rate", sourceId: "t1" },
    );
    expect(totals(ledger).authority).toBe(25);
  });

  it("не мутирует входной журнал", () => {
    const ledger: LedgerEntry[] = [];
    applyAction(ledger, { action: "register", sourceId: "register", makeId });
    expect(ledger).toHaveLength(0);
  });
});

describe("лимиты", () => {
  it("позвать в город — один город за сезон", () => {
    const { results } = run([], { action: "call_city", sourceId: "Тюмень" }, { action: "call_city", sourceId: "Омск" });
    expect(results[1]).toEqual({ ok: false, reason: "cap" });
  });

  it("голоса на доске демок — не больше 20 в неделю", () => {
    const now = new Date("2026-12-14T12:00:00Z");
    const actions = Array.from({ length: 21 }, (_, i) => ({ action: "demo_vote" as const, sourceId: `d${i}`, now }));
    const { results, ledger } = run([], ...actions);
    expect(results.filter((r) => r.ok)).toHaveLength(20);
    expect(results[20]).toEqual({ ok: false, reason: "cap" });
    // следующая неделя — снова можно
    const next = applyAction(ledger, { action: "demo_vote", sourceId: "d99", now: new Date("2026-12-21T12:00:00Z"), makeId });
    expect(next.ok).toBe(true);
  });

  it("огоньки — не больше 5 за релиз", () => {
    const acts = Array.from({ length: 6 }, (_, i) => ({ action: "comment_fire" as const, sourceId: `c${i}`, releaseId: "r1" }));
    const { results, ledger } = run([], ...acts);
    expect(results.filter((r) => r.ok)).toHaveLength(5);
    const other = applyAction(ledger, { action: "comment_fire", sourceId: "c0", releaseId: "r2", makeId });
    expect(other.ok).toBe(true);
  });

  it("друзья — не больше 20 за сезон", () => {
    const acts = Array.from({ length: 22 }, (_, i) => ({ action: "referral" as const, sourceId: `f${i}` }));
    const { ledger } = run([], ...acts);
    expect(totals(ledger).authority).toBe(2000);
  });
});

describe("особые награды", () => {
  it("трансфер: 200 Авторитета и 200 + ставка×3 Фишек", () => {
    const r = applyAction([], { action: "transfer", sourceId: "rumor-1", stake: 40, makeId });
    expect(r.ok && r.entries[0]).toMatchObject({ authority: 200, chips: 320 });
  });

  it("1000 Freestyle: участие / топ-10 / победа", () => {
    const a = applyAction([], { action: "freestyle", sourceId: "s", makeId });
    const b = applyAction([], { action: "freestyle", sourceId: "s", place: 7, makeId });
    const c = applyAction([], { action: "freestyle", sourceId: "s", place: 1, makeId });
    expect([a, b, c].map((x) => (x.ok ? x.entries[0].authority : 0))).toEqual([30, 500, 2000]);
  });

  it("отметка: +30 на седьмой день подряд", () => {
    const acts = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.UTC(2026, 11, 1 + i));
      return { action: "daily" as const, sourceId: d.toISOString().slice(0, 10), now: d };
    });
    const { ledger } = run([], ...acts);
    expect(totals(ledger).authority).toBe(7 * 5 + 30);
  });
});

describe("ранги и рейтинг", () => {
  it("пороги рангов", () => {
    expect(rankFor(0).title).toBe("Новенький");
    expect(rankFor(300).title).toBe("Пехота");
    expect(rankFor(1620).title).toBe("Бригадир");
    expect(rankFor(5000).title).toBe("Авторитет");
    expect(rankFor(12000).title).toBe("Авторитет");
    expect(rankFor(12000, 12).title).toBe("OG");
  });

  it("прогресс до следующего ранга", () => {
    const r = nextRank(1620);
    expect(r.next?.title).toBe("Авторитет");
    expect(r.left).toBe(3380);
  });

  it("голосовать по демкам могут Бригадиры и выше", () => {
    expect(canVoteDemos(1499)).toBe(false);
    expect(canVoteDemos(1500)).toBe(true);
  });

  it("сглаженное среднее тянет редкие оценки к общему среднему", () => {
    expect(bayesRating(10, 1, 7)).toBeCloseTo((30 * 7 + 10) / 31);
    expect(bayesRating(0, 0, 7)).toBe(7);
  });

  it("weekKey возвращает понедельник", () => {
    expect(weekKey(new Date("2026-12-20T10:00:00Z"))).toBe("2026-12-14");
  });
});
