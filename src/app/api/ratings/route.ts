import { currentUser } from "@/shared/server/auth";
import { repo } from "@/shared/server/repo";
import { award, fail, json, ratingsBoard, withMe } from "@/shared/server/service";
import { TRACKS } from "@/shared/mocks/listen";

export const dynamic = "force-dynamic";

export async function GET() {
  return json(await ratingsBoard());
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Нужно войти", 401);
  const body = await req.json().catch(() => ({}));
  const track = TRACKS.find((t) => t.id === body.trackId);
  const score = Math.round(Number(body.score));
  if (!track || !(score >= 1 && score <= 10)) return fail("Оценка от 1 до 10");
  const ok = await repo().addRating({ userId: user.id, nick: user.nick, trackId: track.id, score });
  if (!ok) return fail("Ты уже оценил этот трек", 409);
  const awarded = await award(user, { action: "rate", sourceId: track.id });
  return withMe(user, awarded, { ratings: await ratingsBoard() });
}
