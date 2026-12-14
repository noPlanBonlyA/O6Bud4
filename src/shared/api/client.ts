import type { CityDTO, CommentDTO, MeSnapshot, MutationResult, PollDTO, RatingsDTO } from "./types";

/**
 * Единственная точка обращения к данным. Сейчас — Route Handlers Next.js (/api/*).
 * Для NestJS достаточно задать NEXT_PUBLIC_API_URL: пути и форматы те же.
 */
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function req<T>(path: string, init?: Omit<RequestInit, "body"> & { body?: unknown }): Promise<T> {
  const res = await fetch(BASE + path, {
    ...init,
    credentials: "include",
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? "Что-то пошло не так");
  return data as T;
}

type WithMe<T = object> = MutationResult & T;

export const api = {
  me: () => req<{ me: MeSnapshot | null; storage: string }>("/api/me"),
  updateMe: (patch: { city?: string; albumTheme?: string }) => req<WithMe>("/api/me", { method: "PATCH", body: patch }),
  register: (b: { nick: string; password: string; city?: string }) => req<WithMe>("/api/auth/register", { method: "POST", body: b }),
  login: (b: { nick: string; password: string }) => req<WithMe>("/api/auth/login", { method: "POST", body: b }),
  demo: () => req<WithMe>("/api/auth/demo", { method: "POST" }),
  logout: () => req<{ ok: true }>("/api/auth/logout", { method: "POST" }),

  points: (b: { action: string; sourceId?: string; stake?: number; place?: number }) =>
    req<WithMe<{ duplicate: boolean }>>("/api/points", { method: "POST", body: b }),

  cities: () => req<{ cities: CityDTO[] }>("/api/cities"),
  callCity: (city: string) =>
    req<WithMe<{ cities: CityDTO[]; city: { id: string; name: string } }>>("/api/cities", { method: "POST", body: { city } }),

  comments: (track: string) => req<{ comments: CommentDTO[] }>(`/api/comments?track=${encodeURIComponent(track)}`),
  comment: (b: { trackId: string; second: number; text: string }) =>
    req<{ ok: true; comment: CommentDTO }>("/api/comments", { method: "POST", body: b }),

  ratings: () => req<RatingsDTO>("/api/ratings"),
  rate: (trackId: string, score: number) =>
    req<WithMe<{ ratings: RatingsDTO }>>("/api/ratings", { method: "POST", body: { trackId, score } }),

  poll: (poll: string) => req<PollDTO>(`/api/poll?poll=${poll}`),
  vote: (poll: string, option: string, remove = false) =>
    req<WithMe<{ poll: PollDTO }>>("/api/poll", { method: "POST", body: { poll, option, remove } }),
};
