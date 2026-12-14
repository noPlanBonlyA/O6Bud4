import "server-only";
import { neon } from "@neondatabase/serverless";
import type { LedgerEntry, PointAction } from "@/features/points/model";

/**
 * Слой хранения. Две реализации с одним интерфейсом:
 *  - PgRepo — Postgres (Neon / Vercel Postgres), включается, если задан DATABASE_URL;
 *  - MemoryRepo — в памяти процесса, для локального запуска без БД.
 * В БД лежат только данные пользователей; стартовые моки (голоса, комментарии,
 * оценки) подмешиваются сверху в `shared/server/service.ts`.
 * При переезде на NestJS этот интерфейс становится репозиториями TypeORM/Prisma.
 */

export interface UserRow {
  id: string;
  nick: string;
  passwordHash: string | null;
  city: string | null;
  albumTheme: string | null;
  isDemo: boolean;
  createdAt: string;
}

export interface CommentRow {
  id: string;
  trackId: string;
  second: number;
  nick: string;
  text: string;
  author: boolean;
  userId: string | null;
  createdAt: string;
}

export interface RatingRow {
  userId: string;
  nick: string;
  trackId: string;
  score: number;
  createdAt: string;
}

export interface Repo {
  kind: "postgres" | "memory";
  createUser(u: Omit<UserRow, "createdAt">): Promise<UserRow | null>;
  userByNick(nick: string): Promise<UserRow | null>;
  userById(id: string): Promise<UserRow | null>;
  updateUser(id: string, patch: { city?: string; albumTheme?: string }): Promise<void>;
  ledger(userId: string): Promise<LedgerEntry[]>;
  insertLedger(userId: string, entries: LedgerEntry[]): Promise<LedgerEntry[]>;
  cityVotes(): Promise<Record<string, number>>;
  /** Один голос «позвать в город» на пользователя за сезон */
  addCityVote(userId: string, cityId: string, season: string): Promise<boolean>;
  comments(trackId: string): Promise<CommentRow[]>;
  commentById(id: string): Promise<CommentRow | null>;
  addComment(c: Omit<CommentRow, "createdAt">): Promise<CommentRow>;
  ratings(): Promise<RatingRow[]>;
  addRating(r: Omit<RatingRow, "createdAt">): Promise<boolean>;
  pollCounts(poll: string): Promise<Record<string, number>>;
  myPoll(poll: string, userId: string): Promise<string[]>;
  addPollVote(poll: string, userId: string, option: string): Promise<boolean>;
  removePollVote(poll: string, userId: string, option: string): Promise<void>;
  topUsers(limit: number): Promise<{ nick: string; authority: number }[]>;
}

/* ───────────────────────── Memory ───────────────────────── */

interface MemState {
  users: UserRow[];
  ledger: (LedgerEntry & { userId: string })[];
  cityVotes: { userId: string; cityId: string; season: string }[];
  comments: CommentRow[];
  ratings: RatingRow[];
  polls: { poll: string; userId: string; option: string }[];
}

class MemoryRepo implements Repo {
  kind = "memory" as const;
  constructor(private s: MemState) {}
  async createUser(u: Omit<UserRow, "createdAt">) {
    if (this.s.users.some((x) => x.nick.toLowerCase() === u.nick.toLowerCase())) return null;
    const row = { ...u, createdAt: new Date().toISOString() };
    this.s.users.push(row);
    return row;
  }
  async userByNick(nick: string) {
    return this.s.users.find((x) => x.nick.toLowerCase() === nick.toLowerCase()) ?? null;
  }
  async userById(id: string) {
    return this.s.users.find((x) => x.id === id) ?? null;
  }
  async updateUser(id: string, patch: { city?: string; albumTheme?: string }) {
    const u = this.s.users.find((x) => x.id === id);
    if (u) Object.assign(u, patch);
  }
  async ledger(userId: string) {
    return this.s.ledger
      .filter((e) => e.userId === userId)
      .map((e) => ({ id: e.id, action: e.action, authority: e.authority, chips: e.chips, sourceId: e.sourceId, createdAt: e.createdAt }));
  }
  async insertLedger(userId: string, entries: LedgerEntry[]) {
    const done: LedgerEntry[] = [];
    for (const e of entries) {
      const dup = this.s.ledger.some((x) => x.userId === userId && x.action === e.action && x.sourceId === e.sourceId);
      if (!dup) {
        this.s.ledger.push({ ...e, userId });
        done.push(e);
      }
    }
    return done;
  }
  async cityVotes() {
    const out: Record<string, number> = {};
    for (const v of this.s.cityVotes) out[v.cityId] = (out[v.cityId] ?? 0) + 1;
    return out;
  }
  async addCityVote(userId: string, cityId: string, season: string) {
    if (this.s.cityVotes.some((v) => v.userId === userId && v.season === season)) return false;
    this.s.cityVotes.push({ userId, cityId, season });
    return true;
  }
  async comments(trackId: string) {
    return this.s.comments.filter((c) => c.trackId === trackId);
  }
  async commentById(id: string) {
    return this.s.comments.find((c) => c.id === id) ?? null;
  }
  async addComment(c: Omit<CommentRow, "createdAt">) {
    const row = { ...c, createdAt: new Date().toISOString() };
    this.s.comments.push(row);
    return row;
  }
  async ratings() {
    return this.s.ratings;
  }
  async addRating(r: Omit<RatingRow, "createdAt">) {
    if (this.s.ratings.some((x) => x.userId === r.userId && x.trackId === r.trackId)) return false;
    this.s.ratings.push({ ...r, createdAt: new Date().toISOString() });
    return true;
  }
  async pollCounts(poll: string) {
    const out: Record<string, number> = {};
    for (const v of this.s.polls) if (v.poll === poll) out[v.option] = (out[v.option] ?? 0) + 1;
    return out;
  }
  async myPoll(poll: string, userId: string) {
    return this.s.polls.filter((v) => v.poll === poll && v.userId === userId).map((v) => v.option);
  }
  async addPollVote(poll: string, userId: string, option: string) {
    if (this.s.polls.some((v) => v.poll === poll && v.userId === userId && v.option === option)) return false;
    this.s.polls.push({ poll, userId, option });
    return true;
  }
  async removePollVote(poll: string, userId: string, option: string) {
    this.s.polls = this.s.polls.filter((v) => !(v.poll === poll && v.userId === userId && v.option === option));
  }
  async topUsers(limit: number) {
    const sums = new Map<string, number>();
    for (const e of this.s.ledger) sums.set(e.userId, (sums.get(e.userId) ?? 0) + e.authority);
    return [...sums.entries()]
      .map(([id, authority]) => ({ nick: this.s.users.find((u) => u.id === id)?.nick ?? "?", authority }))
      .sort((a, b) => b.authority - a.authority)
      .slice(0, limit);
  }
}

/* ───────────────────────── Postgres ───────────────────────── */

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY,
    nick text NOT NULL,
    password_hash text,
    city text,
    album_theme text,
    is_demo boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS users_nick_lower ON users (lower(nick))`,
  `CREATE TABLE IF NOT EXISTS ledger (
    id text PRIMARY KEY,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action text NOT NULL,
    authority integer NOT NULL,
    chips integer NOT NULL,
    source_id text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, action, source_id)
  )`,
  `CREATE TABLE IF NOT EXISTS city_votes (
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    city_id text NOT NULL,
    season text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, season)
  )`,
  `CREATE TABLE IF NOT EXISTS comments (
    id text PRIMARY KEY,
    track_id text NOT NULL,
    second integer NOT NULL,
    nick text NOT NULL,
    text text NOT NULL,
    author boolean NOT NULL DEFAULT false,
    user_id text REFERENCES users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS comments_track ON comments (track_id)`,
  `CREATE TABLE IF NOT EXISTS ratings (
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    nick text NOT NULL,
    track_id text NOT NULL,
    score integer NOT NULL CHECK (score BETWEEN 1 AND 10),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, track_id)
  )`,
  `CREATE TABLE IF NOT EXISTS poll_votes (
    poll text NOT NULL,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    option text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (poll, user_id, option)
  )`,
];

type Sql = ReturnType<typeof neon>;
type Row = Record<string, unknown>;

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));
const toUser = (r: Row): UserRow => ({
  id: String(r.id),
  nick: String(r.nick),
  passwordHash: (r.password_hash as string) ?? null,
  city: (r.city as string) ?? null,
  albumTheme: (r.album_theme as string) ?? null,
  isDemo: Boolean(r.is_demo),
  createdAt: iso(r.created_at),
});
const toComment = (r: Row): CommentRow => ({
  id: String(r.id),
  trackId: String(r.track_id),
  second: Number(r.second),
  nick: String(r.nick),
  text: String(r.text),
  author: Boolean(r.author),
  userId: (r.user_id as string) ?? null,
  createdAt: iso(r.created_at),
});

class PgRepo implements Repo {
  kind = "postgres" as const;
  private ready: Promise<void>;
  constructor(private sql: Sql) {
    this.ready = (async () => {
      for (const s of SCHEMA) await sql.query(s);
    })();
  }
  private async q(text: string, params: unknown[] = []): Promise<Row[]> {
    await this.ready;
    return (await this.sql.query(text, params)) as Row[];
  }
  async createUser(u: Omit<UserRow, "createdAt">) {
    const rows = await this.q(
      `INSERT INTO users (id, nick, password_hash, city, album_theme, is_demo)
       VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING RETURNING *`,
      [u.id, u.nick, u.passwordHash, u.city, u.albumTheme, u.isDemo],
    );
    return rows[0] ? toUser(rows[0]) : null;
  }
  async userByNick(nick: string) {
    const rows = await this.q(`SELECT * FROM users WHERE lower(nick) = lower($1)`, [nick]);
    return rows[0] ? toUser(rows[0]) : null;
  }
  async userById(id: string) {
    const rows = await this.q(`SELECT * FROM users WHERE id = $1`, [id]);
    return rows[0] ? toUser(rows[0]) : null;
  }
  async updateUser(id: string, patch: { city?: string; albumTheme?: string }) {
    await this.q(
      `UPDATE users SET city = COALESCE($2, city), album_theme = COALESCE($3, album_theme) WHERE id = $1`,
      [id, patch.city ?? null, patch.albumTheme ?? null],
    );
  }
  async ledger(userId: string) {
    const rows = await this.q(`SELECT * FROM ledger WHERE user_id = $1 ORDER BY created_at`, [userId]);
    return rows.map((r) => ({
      id: String(r.id),
      action: r.action as PointAction,
      authority: Number(r.authority),
      chips: Number(r.chips),
      sourceId: String(r.source_id),
      createdAt: iso(r.created_at),
    }));
  }
  async insertLedger(userId: string, entries: LedgerEntry[]) {
    const done: LedgerEntry[] = [];
    for (const e of entries) {
      const rows = await this.q(
        `INSERT INTO ledger (id, user_id, action, authority, chips, source_id, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING RETURNING id`,
        [e.id, userId, e.action, e.authority, e.chips, e.sourceId, e.createdAt],
      );
      if (rows.length) done.push(e);
    }
    return done;
  }
  async cityVotes() {
    const rows = await this.q(`SELECT city_id, count(*)::int AS n FROM city_votes GROUP BY city_id`);
    return Object.fromEntries(rows.map((r) => [String(r.city_id), Number(r.n)]));
  }
  async addCityVote(userId: string, cityId: string, season: string) {
    const rows = await this.q(
      `INSERT INTO city_votes (user_id, city_id, season) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING RETURNING user_id`,
      [userId, cityId, season],
    );
    return rows.length > 0;
  }
  async comments(trackId: string) {
    const rows = await this.q(`SELECT * FROM comments WHERE track_id = $1 ORDER BY created_at DESC LIMIT 300`, [trackId]);
    return rows.map(toComment).reverse();
  }
  async commentById(id: string) {
    const rows = await this.q(`SELECT * FROM comments WHERE id = $1`, [id]);
    return rows[0] ? toComment(rows[0]) : null;
  }
  async addComment(c: Omit<CommentRow, "createdAt">) {
    const rows = await this.q(
      `INSERT INTO comments (id, track_id, second, nick, text, author, user_id) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [c.id, c.trackId, c.second, c.nick, c.text, c.author, c.userId],
    );
    return toComment(rows[0]);
  }
  async ratings() {
    const rows = await this.q(`SELECT * FROM ratings ORDER BY created_at DESC LIMIT 2000`);
    return rows.map((r) => ({
      userId: String(r.user_id),
      nick: String(r.nick),
      trackId: String(r.track_id),
      score: Number(r.score),
      createdAt: iso(r.created_at),
    }));
  }
  async addRating(r: Omit<RatingRow, "createdAt">) {
    const rows = await this.q(
      `INSERT INTO ratings (user_id, nick, track_id, score) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING user_id`,
      [r.userId, r.nick, r.trackId, r.score],
    );
    return rows.length > 0;
  }
  async pollCounts(poll: string) {
    const rows = await this.q(`SELECT option, count(*)::int AS n FROM poll_votes WHERE poll = $1 GROUP BY option`, [poll]);
    return Object.fromEntries(rows.map((r) => [String(r.option), Number(r.n)]));
  }
  async myPoll(poll: string, userId: string) {
    const rows = await this.q(`SELECT option FROM poll_votes WHERE poll = $1 AND user_id = $2`, [poll, userId]);
    return rows.map((r) => String(r.option));
  }
  async addPollVote(poll: string, userId: string, option: string) {
    const rows = await this.q(
      `INSERT INTO poll_votes (poll, user_id, option) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING RETURNING option`,
      [poll, userId, option],
    );
    return rows.length > 0;
  }
  async removePollVote(poll: string, userId: string, option: string) {
    await this.q(`DELETE FROM poll_votes WHERE poll = $1 AND user_id = $2 AND option = $3`, [poll, userId, option]);
  }
  async topUsers(limit: number) {
    const rows = await this.q(
      `SELECT u.nick, sum(l.authority)::int AS a FROM ledger l JOIN users u ON u.id = l.user_id
       GROUP BY u.nick ORDER BY a DESC LIMIT $1`,
      [limit],
    );
    return rows.map((r) => ({ nick: String(r.nick), authority: Number(r.a) }));
  }
}

/* ───────────────────────── singleton ───────────────────────── */

const g = globalThis as unknown as { __ogbRepo?: Repo };

export function repo(): Repo {
  if (g.__ogbRepo) return g.__ogbRepo;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  g.__ogbRepo = url
    ? new PgRepo(neon(url))
    : new MemoryRepo({ users: [], ledger: [], cityVotes: [], comments: [], ratings: [], polls: [] });
  return g.__ogbRepo;
}
