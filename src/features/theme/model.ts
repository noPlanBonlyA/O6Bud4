"use client";
import { createStore } from "@/shared/lib/store";
import { THEME_KEYS, THEME_STORAGE_KEY, type ThemeKey } from "@/shared/config/themes";

export const themeStore = createStore<ThemeKey>("base");

export function initTheme() {
  const cur = document.documentElement.dataset.theme as ThemeKey | undefined;
  if (cur && THEME_KEYS.includes(cur)) themeStore.set(cur);
}

let t: ReturnType<typeof setTimeout> | undefined;

export function setTheme(key: ThemeKey) {
  const html = document.documentElement;
  if (html.dataset.theme === key) return;
  html.classList.add("theme-anim");
  html.dataset.theme = key;
  themeStore.set(key);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, key);
  } catch {}
  clearTimeout(t);
  t = setTimeout(() => html.classList.remove("theme-anim"), 450);
}

/** Встраивается в <head>, чтобы тема применилась до первой отрисовки */
export const themeBootScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t&&${JSON.stringify(
  THEME_KEYS,
)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;
