import { currentUser } from "@/shared/server/auth";
import { repo } from "@/shared/server/repo";
import { commentsFor, fail, json, uid } from "@/shared/server/service";
import { TRACKS } from "@/shared/mocks/listen";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const track = new URL(req.url).searchParams.get("track") ?? "t03";
  return json({ comments: await commentsFor(track) });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Нужно войти", 401);
  const body = await req.json().catch(() => ({}));
  const track = TRACKS.find((t) => t.id === body.trackId);
  const text = String(body.text ?? "").trim().slice(0, 140);
  if (!track || !text) return fail("Пустой комментарий");
  const second = Math.max(0, Math.min(track.duration, Math.round(Number(body.second) || 0)));
  const c = await repo().addComment({
    id: uid(),
    trackId: track.id,
    second,
    nick: user.nick,
    text,
    author: false,
    userId: user.id,
  });
  return json({ ok: true, comment: { ...c, fires: 0 } });
}
