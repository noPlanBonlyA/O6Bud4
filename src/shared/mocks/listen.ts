/**
 * Комната прослушивания. Названия треков — заглушки: настоящего аудио и
 * треклиста в демо нет, прав на музыку пока нет.
 */
export interface Track {
  id: string;
  no: string;
  title: string;
  duration: number; // сек
  clubOnly?: boolean;
}

export const RELEASE_ID = "premiere-demo";
export const RELEASE_TITLE = "Премьера · демо-релиз";

export const TRACKS: Track[] = [
  { id: "t00", no: "00", title: "Трек 0", duration: 96, clubOnly: true },
  { id: "t01", no: "01", title: "Трек 01", duration: 148 },
  { id: "t02", no: "02", title: "Трек 02", duration: 162 },
  { id: "t03", no: "03", title: "Трек 03", duration: 139 },
  { id: "t04", no: "04", title: "Трек 04", duration: 171 },
  { id: "t05", no: "05", title: "Трек 05", duration: 155 },
  { id: "t06", no: "06", title: "Трек 06", duration: 184 },
];

export interface SeedComment {
  trackId: string;
  second: number;
  nick: string;
  text: string;
  author?: boolean;
  fires?: number;
}

/** 30 комментариев, включая заметки артиста (помечены author). Тексты заметок — примеры для демо. */
export const SEED_COMMENTS: SeedComment[] = [
  { trackId: "t03", second: 3, nick: "OG Buda", text: "[пример заметки] вступление писали одним дублем", author: true },
  { trackId: "t03", second: 6, nick: "tyumen_72", text: "родные, началось", fires: 14 },
  { trackId: "t03", second: 9, nick: "kirill.opg", text: "этот бас", fires: 6 },
  { trackId: "t03", second: 13, nick: "masha_freerio", text: "звук как на третьей фририо", fires: 9 },
  { trackId: "t03", second: 17, nick: "lyoha_spb", text: "сейчас будет заход", fires: 3 },
  { trackId: "t03", second: 21, nick: "OG Buda", text: "[пример заметки] тут бит меняется — послушайте в наушниках", author: true },
  { trackId: "t03", second: 24, nick: "nastya_omsk", text: "СМЕНА БИТА", fires: 22 },
  { trackId: "t03", second: 28, nick: "dima_ekb", text: "вот это переход", fires: 11 },
  { trackId: "t03", second: 33, nick: "sanya_nsk", text: "мичиган флоу на месте", fires: 5 },
  { trackId: "t03", second: 38, nick: "vika.skuchau", text: "честно и без лишнего", fires: 8 },
  { trackId: "t03", second: 44, nick: "tyumen_72", text: "это на сходке будут орать все", fires: 17 },
  { trackId: "t03", second: 49, nick: "pox.vawe.fan", text: "пох ваще, на репит", fires: 12 },
  { trackId: "t03", second: 55, nick: "OG Buda", text: "[пример заметки] этот куплет переписывал трижды", author: true },
  { trackId: "t03", second: 58, nick: "arsen_krd", text: "строчка года", fires: 30 },
  { trackId: "t03", second: 63, nick: "polina_msk", text: "мурашки", fires: 7 },
  { trackId: "t03", second: 69, nick: "egor_kzn", text: "заберите меня на выезд", fires: 4 },
  { trackId: "t03", second: 74, nick: "masha_freerio", text: "вот ради этого и ждали", fires: 9 },
  { trackId: "t03", second: 80, nick: "kirill.opg", text: "припев залетит", fires: 13 },
  { trackId: "t03", second: 87, nick: "dima_ekb", text: "эдлибы на месте", fires: 2 },
  { trackId: "t03", second: 93, nick: "sanya_nsk", text: "ставлю 10 заранее", fires: 6 },
  { trackId: "t03", second: 99, nick: "OG Buda", text: "[пример заметки] финал — то, что осталось с демки", author: true },
  { trackId: "t03", second: 104, nick: "nastya_omsk", text: "аутро как в скучаю но работаю", fires: 15 },
  { trackId: "t03", second: 112, nick: "vika.skuchau", text: "спасибо, родной", fires: 19 },
  { trackId: "t03", second: 121, nick: "lyoha_spb", text: "ещё раз", fires: 3 },
  { trackId: "t03", second: 130, nick: "tyumen_72", text: "лучший трек релиза, без вариантов", fires: 10 },
  { trackId: "t01", second: 5, nick: "polina_msk", text: "интро сразу в голову", fires: 4 },
  { trackId: "t01", second: 40, nick: "arsen_krd", text: "это оно", fires: 6 },
  { trackId: "t02", second: 12, nick: "egor_kzn", text: "тёмный звук, как опг", fires: 5 },
  { trackId: "t02", second: 70, nick: "OG Buda", text: "[пример заметки] здесь сэмпл с бабушкиной кассеты", author: true },
  { trackId: "t04", second: 20, nick: "dima_ekb", text: "жду этот на концерте", fires: 8 },
];

/** Ники моковых «зрителей» */
export const BOT_NICKS = [
  "tyumen_72", "kirill.opg", "masha_freerio", "lyoha_spb", "nastya_omsk", "dima_ekb", "sanya_nsk",
  "vika.skuchau", "pox.vawe.fan", "arsen_krd", "polina_msk", "egor_kzn", "rndm_crew_fan", "melon.kid",
];

export const BOT_LINES = [
  "родные, качает", "на репит", "вот это поворот", "бас разносит", "строчка в статус", "заберите на выезд",
  "этот флоу", "мурашки", "честно", "голос стал другой", "сходка будет громкой", "лучший на релизе",
  "ждём клип", "ставлю 10", "переход огонь", "звук как из тюмени",
];

/** Стартовые оценки зала (track → список оценок) */
export const SEED_RATINGS: Record<string, number[]> = {
  t01: [8, 9, 7, 9, 10, 8, 8, 9, 7, 9, 8, 10],
  t02: [7, 8, 7, 6, 8, 9, 7, 8, 7],
  t03: [10, 9, 10, 9, 10, 8, 10, 9, 10, 9, 10, 10, 9, 8, 10],
  t04: [8, 7, 9, 8, 8, 9, 7],
  t05: [6, 7, 8, 7, 7, 6],
  t06: [9, 8, 9, 9, 10, 8, 9, 8],
};
