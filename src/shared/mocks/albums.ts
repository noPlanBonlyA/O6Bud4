import type { ThemeKey } from "@/shared/config/themes";

export interface Album {
  id: string;
  theme: ThemeKey;
  title: string;
  date: string; // как показывать
  year: string;
  covers: string[];
  guests?: string[];
  meta?: string;
  lead: string;
  body: string[];
}

export const ALBUMS: Album[] = [
  {
    id: "sladkih",
    theme: "sladkih",
    title: "Сладких снов",
    date: "26.10.2018",
    year: "2018",
    covers: ["/img/sladkihSnov.jpg"],
    meta: "совместно с Платиной",
    lead: "Ночь, баобабы и светящееся розовое кольцо.",
    body: [
      "Совместный альбом с Платиной. Ещё до ОПГ СИТИ — отправная точка, с которой многие и начали слушать.",
    ],
  },
  {
    id: "opg",
    theme: "opg",
    title: "ОПГ СИТИ",
    date: "29.11.2019",
    year: "2019",
    covers: ["/img/opgCity.jpg"],
    guests: ["Feduk", "Платина", "OBLADAET", "Big Baby Tape", "Yanix", "Lil Morty"],
    lead: "Про группировки тут буквально ничего нет: Грише просто понравилось, как звучат эти слова.",
    body: [
      "Но в этих словах — его детство и отец, связанный с «тем миром».",
      "Федук заранее говорил, что Буда выстрелит. Здесь он и выстрелил.",
      "Фанаты описывают альбом как ночную поездку на заднем сиденье такси.",
    ],
  },
  {
    id: "freerio",
    theme: "freerio",
    title: "FREERIO",
    date: "30.04.2021",
    year: "2021",
    covers: ["/img/freerio1.jpg"],
    guests: ["Scally Milano", "MAYOT", "Soda Luv", "163ONMYNECK", "Seemee", "Егор Крид"],
    lead: "Название собрано из вырезанных букв — как записка с требованием выкупа.",
    body: [
      "Трилогия посвящена детройтскому рэперу Rio Da Yung OG, которого в 2021 году посадили на 5 лет. На обложках щека Буды в волдырях — как у Рио.",
      "Буда одним из первых перенёс на русский мичиганский подход: писать трек фристайлом.",
    ],
  },
  {
    id: "sexy",
    theme: "sexy",
    title: "SEXY DRILL",
    date: "30.04.2021",
    year: "2021",
    covers: ["/img/sexy_drill.jpg"],
    lead: "Вышел в один день с FREERIO: два альбома — два лица.",
    body: ["Ночной фиолет, хром и красная подпись от руки. Открывается треком «300 (Интро)»."],
  },
  {
    id: "freerio2",
    theme: "freerio2",
    title: "FREERIO 2",
    date: "29.04.2022",
    year: "2022",
    covers: ["/img/freerio2.jpg"],
    guests: ["YN Jay", "KrispyLife Kidd"],
    lead: "Фиолет. На фитах — настоящие детройтцы.",
    body: ["Вторая часть трилогии: связь с Мичиганом теперь не только в подходе, но и в гостях."],
  },
  {
    id: "skuchau",
    theme: "skuchau",
    title: "Скучаю, но (ещё) работаю",
    date: "21.04.2023 · 28.11.2025",
    year: "2023/2025",
    covers: ["/img/skuchau_no_rabotau2023.jpg", "/img/skuchau_no_eshe_rabotau.jpg"],
    lead: "Строгий чёрно-белый разворот. На первой обложке — мама, на второй — бабушка.",
    body: [
      "11-й альбом «казался финалом, а оказался паузой»: 23 трека про самокопание и принятие.",
    ],
  },
  {
    id: "pox",
    theme: "pox",
    title: "POX VAWË",
    date: "0.5 — 17.11.2023 · полная — 08.12.2023",
    year: "2023",
    covers: ["/img/pox_vawe0.5.jpg", "/img/pox_vawe.jpg"],
    meta: "0.5 — 19 треков · полная версия — 22 трека",
    lead: "Читается «пох ваще».",
    body: [
      "На доске было две колонки маркером: «СНР» и «pox vawe». Магнум прочитал надпись вслух как «Покс ваве» — так и родилось название.",
      "Неоновое НЛО над Москва-Сити.",
    ],
  },
  {
    id: "freerio3",
    theme: "freerio3",
    title: "FREERIO 3",
    date: "11.10.2024",
    year: "2024",
    covers: ["/img/freerio3.jpg"],
    lead: "Чёрно-белая. Сам Буда назвал её одновременно пиком и началом нового.",
    body: ["Финал трилогии FREERIO."],
  },
  {
    id: "szn",
    theme: "szn",
    title: "SZN",
    date: "10.01.2025",
    year: "2025",
    covers: ["/img/szn.jpg"],
    guests: ["Слава КПСС", "MAYOT", "Джон Гарик", "ANIKV"],
    meta: "20 треков · 50:04",
    lead: "Вышел без анонса — прямо в день рождения.",
    body: ["20 треков, 50 минут 04 секунды. Новый сезон."],
  },
];

/** Порядок на полке (хронология) */
export const SHELF = ALBUMS;
