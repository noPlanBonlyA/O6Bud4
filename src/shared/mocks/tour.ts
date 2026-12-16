/** Демо-данные: даты и площадки — примеры, не реальный тур. */
export interface City {
  id: string;
  name: string;
  lon: number;
  lat: number;
}

export const CITIES: City[] = [
  { id: "msk", name: "Москва", lon: 37.62, lat: 55.75 },
  { id: "spb", name: "Санкт-Петербург", lon: 30.32, lat: 59.94 },
  { id: "tyumen", name: "Тюмень", lon: 65.53, lat: 57.15 },
  { id: "ekb", name: "Екатеринбург", lon: 60.6, lat: 56.84 },
  { id: "nsk", name: "Новосибирск", lon: 82.92, lat: 55.03 },
  { id: "kzn", name: "Казань", lon: 49.11, lat: 55.79 },
  { id: "krd", name: "Краснодар", lon: 38.98, lat: 45.04 },
  { id: "omsk", name: "Омск", lon: 73.37, lat: 54.99 },
  { id: "nnov", name: "Нижний Новгород", lon: 44.0, lat: 56.33 },
  { id: "samara", name: "Самара", lon: 50.1, lat: 53.2 },
  { id: "rostov", name: "Ростов-на-Дону", lon: 39.72, lat: 47.24 },
  { id: "ufa", name: "Уфа", lon: 55.97, lat: 54.74 },
  { id: "perm", name: "Пермь", lon: 56.25, lat: 58.01 },
  { id: "krsk", name: "Красноярск", lon: 92.87, lat: 56.01 },
  { id: "irk", name: "Иркутск", lon: 104.28, lat: 52.29 },
  { id: "vlad", name: "Владивосток", lon: 131.89, lat: 43.12 },
  { id: "khab", name: "Хабаровск", lon: 135.07, lat: 48.48 },
  { id: "surgut", name: "Сургут", lon: 73.4, lat: 61.25 },
  { id: "chel", name: "Челябинск", lon: 61.4, lat: 55.16 },
  { id: "voronezh", name: "Воронеж", lon: 39.2, lat: 51.67 },
  { id: "kld", name: "Калининград", lon: 20.51, lat: 54.71 },
  { id: "murmansk", name: "Мурманск", lon: 33.08, lat: 68.97 },
  { id: "yakutsk", name: "Якутск", lon: 129.73, lat: 62.03 },
  { id: "sochi", name: "Сочи", lon: 39.72, lat: 43.6 },
];

/** Стартовые голоса «Позови в свой город» — 5 городов */
export const SEED_CITY_VOTES: Record<string, number> = {
  tyumen: 4820,
  nsk: 3110,
  krd: 2640,
  omsk: 1985,
  surgut: 1240,
};

export interface TourDate {
  id: string;
  date: string;
  city: string;
  venue: string;
  status: "early" | "sale" | "soldout";
  /** Ссылка на продажу билетов (Яндекс Афиша, Ticketscloud и т.п.) */
  ticketUrl?: string;
}

/**
 * Реальные даты тура. Пусто — на сайте «Скоро объявим новые даты», как сейчас на ogbuda.com.
 * Формат: { id: "c-msk-0313", date: "13.03.2027", city: "Москва", venue: "…", status: "sale", ticketUrl: "https://…" }
 */
export const TOUR: TourDate[] = [];

/** Даты-примеры для показа (только при NEXT_PUBLIC_DEMO_DATA≠0) */
export const TOUR_SAMPLE: TourDate[] = [
  { id: "c-msk-0313", date: "13.03.2027", city: "Москва", venue: "ВТБ Арена · малая", status: "early" },
  { id: "c-spb-0320", date: "20.03.2027", city: "Санкт-Петербург", venue: "Sk Arena", status: "early" },
  { id: "c-ekb-0327", date: "27.03.2027", city: "Екатеринбург", venue: "Teleclub", status: "sale" },
  { id: "c-tmn-0403", date: "03.04.2027", city: "Тюмень", venue: "домашний выезд", status: "sale" },
  { id: "c-nsk-0410", date: "10.04.2027", city: "Новосибирск", venue: "Подземка", status: "sale" },
  { id: "c-kzn-0417", date: "17.04.2027", city: "Казань", venue: "Пирамида", status: "soldout" },
];

/** Пул треков для сетлиста — реальные альбомы, без выдуманных названий песен */
export const SETLIST_POOL = [
  "300 (Интро) · SEXY DRILL",
  "Трек с ОПГ СИТИ",
  "Трек с FREERIO",
  "Трек с FREERIO 2",
  "Трек с FREERIO 3",
  "Трек с POX VAWË",
  "Трек с SZN",
  "Трек со «Скучаю, но работаю»",
  "Трек со «Сладких снов»",
  "Новый трек с премьеры",
];
