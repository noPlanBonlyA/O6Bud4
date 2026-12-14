"use client";
import { createStore } from "@/shared/lib/store";
import { api, ApiError } from "@/shared/api/client";
import type { MeSnapshot, MutationResult } from "@/shared/api/types";
import { RULES } from "@/features/points/model";
import { toast } from "@/shared/ui/toast";

interface SessionState {
  me: MeSnapshot | null;
  loaded: boolean;
  storage: string;
  /** Последний скачок ранга — для вспышки */
  rankUp: string | null;
  /** Флаг «только что начислили» — для анимации счётчика */
  pulse: number;
}

export const session = createStore<SessionState>({ me: null, loaded: false, storage: "", rankUp: null, pulse: 0 });

/* Модалка входа */
export const authModal = createStore<{ open: boolean; reason?: string }>({ open: false });
export const openAuth = (reason?: string) => authModal.set({ open: true, reason });
export const closeAuth = () => authModal.set({ open: false });

export async function refreshMe() {
  try {
    const r = await api.me();
    session.set((s) => ({ ...s, me: r.me, loaded: true, storage: r.storage }));
  } catch {
    session.set((s) => ({ ...s, loaded: true }));
  }
}

const word = (n: number) => {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return "Авторитета";
  if (b === 1) return "Авторитет";
  return "Авторитета";
};

/** Принимает ответ мутации: обновляет профиль, показывает тосты и вспышку ранга */
export function applyResult(r: Pick<MutationResult, "me" | "awarded">) {
  const prev = session.get().me;
  const total = r.awarded.reduce((a, e) => a + e.authority, 0);
  session.set((s) => ({
    ...s,
    me: r.me,
    pulse: total ? s.pulse + 1 : s.pulse,
    rankUp: prev && prev.rank !== r.me.rank ? r.me.rank : s.rankUp,
  }));
  for (const e of r.awarded) {
    toast({ title: `+${e.authority} ${word(e.authority)}`, sub: RULES[e.action]?.label });
  }
}

export const clearRankUp = () => session.set((s) => ({ ...s, rankUp: null }));

/**
 * Обёртка для действий, требующих входа: при 401 открывает модалку,
 * остальные ошибки показывает тостом.
 */
export async function guarded<T>(fn: () => Promise<T>, reason?: string): Promise<T | null> {
  if (!session.get().me) {
    openAuth(reason);
    return null;
  }
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) openAuth(reason);
    else toast({ title: "Не вышло", sub: (e as Error).message, tone: "error" });
    return null;
  }
}

export async function demoLogin() {
  const r = await api.demo();
  applyResult(r);
  closeAuth();
  toast({ title: `Привет, ${r.me.user.nick}`, sub: `${r.me.rank} · ${r.me.authority} Авторитета`, tone: "plain" });
  return r;
}

export async function logout() {
  await api.logout();
  session.set((s) => ({ ...s, me: null }));
}
