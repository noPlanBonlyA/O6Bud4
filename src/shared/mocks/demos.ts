export type DemoColumn = "work" | "finish" | "shelf";

export interface Demo {
  id: string;
  title: string;
  column: DemoColumn;
  note: string;
  bpm: number;
  seedVotes: number;
}

export const DEMO_COLUMNS: { key: DemoColumn; title: string }[] = [
  { key: "work", title: "в работе" },
  { key: "finish", title: "доделать" },
  { key: "shelf", title: "в стол" },
];

/** Заглушки: 30 секунд синтезированного тона вместо реальных демок */
export const DEMOS: Demo[] = [
  { id: "d1", title: "демка_01_ночь", column: "work", note: "бит готов, куплет один", bpm: 142, seedVotes: 412 },
  { id: "d2", title: "демка_02_тмн", column: "work", note: "припев под вопросом", bpm: 128, seedVotes: 288 },
  { id: "d3", title: "демка_03_free", column: "finish", note: "фристайл, нужен второй куплет", bpm: 150, seedVotes: 537 },
  { id: "d4", title: "демка_04_мама", column: "finish", note: "медленная, без барабанов", bpm: 86, seedVotes: 201 },
  { id: "d5", title: "демка_05_сити", column: "shelf", note: "старый звук, вернуть?", bpm: 136, seedVotes: 96 },
  { id: "d6", title: "демка_06_нло", column: "shelf", note: "неоновый синт", bpm: 120, seedVotes: 144 },
];

export const MERCH_FRAMES = [
  { id: "f12a", photo: "/img/buda3.jpg", label: "12A" },
  { id: "f13a", photo: "/img/buda5.jpg", label: "13A" },
  { id: "f14a", photo: "/img/buda7.jpg", label: "14A" },
  { id: "f15a", photo: "/img/buda1.jpg", label: "15A" },
  { id: "f16a", photo: "/img/buda6.jpg", label: "16A" },
];
