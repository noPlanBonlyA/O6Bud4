import { currentUser } from "@/shared/server/auth";
import { award, fail, withMe } from "@/shared/server/service";
import { dayKey, type PointAction } from "@/features/points/model";

/**
 * Действия, которые в демо можно вызвать с клиента. В проде concert_qr, ticket,
 * meetup, transfer и freestyle начисляет только сервер по событиям (скан QR,
 * оплата, решение модератора).
 */
const CLIENT_ACTIONS: PointAction[] = ["daily", "listen", "concert_qr", "meetup", "transfer", "freestyle", "ticket"];

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Нужно войти", 401);
  const body = await req.json().catch(() => ({}));
  const action = body.action as PointAction;
  if (!CLIENT_ACTIONS.includes(action)) return fail("Недопустимое действие");
  const sourceId = action === "daily" ? dayKey(new Date()) : String(body.sourceId ?? "").slice(0, 80);
  if (!sourceId) return fail("Нет sourceId");
  const awarded = await award(user, {
    action,
    sourceId,
    stake: Number(body.stake) || undefined,
    place: Number(body.place) || undefined,
  });
  return withMe(user, awarded, { duplicate: awarded.length === 0 });
}
