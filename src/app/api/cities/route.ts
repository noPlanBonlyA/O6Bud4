import { currentUser } from "@/shared/server/auth";
import { repo } from "@/shared/server/repo";
import { award, cityBoard, fail, json, resolveCity, withMe } from "@/shared/server/service";
import { SEASON } from "@/features/points/model";

export const dynamic = "force-dynamic";

export async function GET() {
  return json({ cities: await cityBoard() });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Нужно войти", 401);
  const body = await req.json().catch(() => ({}));
  const city = resolveCity(String(body.city ?? ""));
  if (!city) return fail("Не нашли такой город в списке. Попробуй: Омск, Сургут, Якутск…");
  const added = await repo().addCityVote(user.id, city.id, SEASON);
  if (!added) return fail("В этом сезоне ты уже позвал свой город", 409);
  const awarded = await award(user, { action: "call_city", sourceId: city.id });
  return withMe(user, awarded, { cities: await cityBoard(), city });
}
