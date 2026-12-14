export type ThemeKey =
  | "base"
  | "opg"
  | "freerio"
  | "freerio2"
  | "freerio3"
  | "sexy"
  | "pox"
  | "szn"
  | "skuchau"
  | "sladkih";

export interface ThemeDef {
  key: ThemeKey;
  title: string;
  /** Картинка шапки (public/img) */
  hero: string;
  /** Маленькая обложка для панели тем */
  cover: string;
  grayscale?: boolean;
}

export const THEMES: ThemeDef[] = [
  { key: "base", title: "Базовая", hero: "/img/buda1.jpg", cover: "/img/buda1.jpg" },
  { key: "opg", title: "ОПГ СИТИ", hero: "/img/opgCity.jpg", cover: "/img/opgCity.jpg" },
  { key: "freerio", title: "FREERIO", hero: "/img/freerio1.jpg", cover: "/img/freerio1.jpg" },
  { key: "freerio2", title: "FREERIO 2", hero: "/img/freerio2.jpg", cover: "/img/freerio2.jpg" },
  { key: "freerio3", title: "FREERIO 3", hero: "/img/freerio3.jpg", cover: "/img/freerio3.jpg", grayscale: true },
  { key: "sexy", title: "SEXY DRILL", hero: "/img/sexy_drill.jpg", cover: "/img/sexy_drill.jpg" },
  { key: "pox", title: "POX VAWË", hero: "/img/pox_vawe.jpg", cover: "/img/pox_vawe.jpg" },
  { key: "szn", title: "SZN", hero: "/img/szn.jpg", cover: "/img/szn.jpg" },
  { key: "skuchau", title: "Скучаю, но работаю", hero: "/img/skuchau_no_eshe_rabotau.jpg", cover: "/img/skuchau_no_eshe_rabotau.jpg" },
  { key: "sladkih", title: "Сладких снов", hero: "/img/sladkihSnov.jpg", cover: "/img/sladkihSnov.jpg" },
];

export const THEME_KEYS = THEMES.map((t) => t.key);
export const THEME_STORAGE_KEY = "ogb-theme";

export const themeByKey = (k: string): ThemeDef =>
  THEMES.find((t) => t.key === k) ?? THEMES[0];
