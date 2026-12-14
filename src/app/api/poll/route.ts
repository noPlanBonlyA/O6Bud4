import { currentUser } from "@/shared/server/auth";
import { repo } from "@/shared/server/repo";
import { award, fail, json, pollState, POLLS, type PollKey, withMe } from "@/shared/server/service";
import { canVoteDemos, totals } from "@/features/points/model";
import { RELEASE_ID } from "@/shared/mocks/listen";

export const dynamic = "force-dynamic";

const isPoll = (p: unknown): p is PollKey => typeof p === "string" && p in POLLS;

export async function GET(req: Request) {
  const poll = new URL(req.url).searchParams.get("poll");
  if (!isPoll(poll)) return fail("Нет такого голосования");
  return json(await pollState(poll, await currentUser()));
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Нужно войти", 401);
  const body = await req.json().catch(() => ({}));
  const poll = body.poll;
  const option = String(body.option ?? "").slice(0, 80);
  if (!isPoll(poll) || !option) return fail("Нет такого голосования");

  const mine = await repo().myPoll(poll, user.id);
  if (body.remove) {
    if (poll === "setlist" || poll === "merch") await repo().removePollVote(poll, user.id, option);
    return withMe(user, [], { poll: await pollState(poll, user) });
  }
  if (poll === "merch" && mine.length) await repo().removePollVote(poll, user.id, mine[0]);
  else if (mine.length >= POLLS[poll].max) return fail(`Можно выбрать не больше ${POLLS[poll].max}`, 409);

  if (poll === "demo") {
    const a = totals(await repo().ledger(user.id)).authority;
    if (!canVoteDemos(a)) return fail("Голосовать могут Бригадиры и выше: нужно 1 500 Авторитета", 403);
  }

  const added = await repo().addPollVote(poll, user.id, option);
  if (!added) return fail("Голос уже учтён", 409);

  let awarded = poll === "demo" ? await award(user, { action: "demo_vote", sourceId: option }) : [];

  // 10 огоньков на комментарии — +20 автору комментария
  if (poll === "fire") {
    const state = await pollState("fire", user);
    const c = await repo().commentById(option);
    if (c?.userId && state.counts[option] === 10) {
      const author = await repo().userById(c.userId);
      if (author) {
        const got = await award(author, { action: "comment_fire", sourceId: option, releaseId: RELEASE_ID });
        if (author.id === user.id) awarded = got;
      }
    }
  }
  return withMe(user, awarded, { poll: await pollState(poll, user) });
}
