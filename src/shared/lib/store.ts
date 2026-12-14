import { useSyncExternalStore } from "react";

/** Крошечный стор без зависимостей */
export function createStore<T>(initial: T) {
  let state = initial;
  const subs = new Set<() => void>();
  return {
    get: () => state,
    set(next: T | ((s: T) => T)) {
      state = typeof next === "function" ? (next as (s: T) => T)(state) : next;
      subs.forEach((f) => f());
    },
    subscribe(f: () => void) {
      subs.add(f);
      return () => subs.delete(f);
    },
    use<R = T>(sel: (s: T) => R = (s) => s as unknown as R): R {
      return useSyncExternalStore(
        this.subscribe,
        () => sel(state),
        () => sel(initial),
      );
    },
  };
}
