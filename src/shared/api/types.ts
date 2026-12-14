import type { LedgerEntry } from "@/features/points/model";

export interface MeSnapshot {
  user: { id: string; nick: string; city: string | null; albumTheme: string | null; isDemo: boolean };
  authority: number;
  chips: number;
  rank: string;
  nextRank: string | null;
  progress: number;
  left: number;
  ledger: LedgerEntry[];
}

export interface MutationResult {
  ok: true;
  awarded: LedgerEntry[];
  me: MeSnapshot;
}

export interface CityDTO {
  id: string;
  name: string;
  lon: number | null;
  lat: number | null;
  votes: number;
}

export interface CommentDTO {
  id: string;
  trackId: string;
  second: number;
  nick: string;
  text: string;
  author: boolean;
  fires: number;
  createdAt: string;
}

export interface RatingsDTO {
  mean: number;
  tracks: Record<string, { n: number; avg: number; score: number }>;
  killfeed: { nick: string; score: number; trackId: string; at: string }[];
}

export interface PollDTO {
  counts: Record<string, number>;
  mine: string[];
}
