import { currentUser } from "@/shared/server/auth";
import { repo } from "@/shared/server/repo";
import { fail, json, meSnapshot } from "@/shared/server/service";
import { THEME_KEYS } from "@/shared/config/themes";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  return json({ me: user ? await meSnapshot(user) : null, storage: repo().kind });
}

export async function PATCH(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Нужно войти", 401);
  const body = await req.json().catch(() => ({}));
  const city = typeof body.city === "string" ? body.city.trim().slice(0, 40) : undefined;
  const albumTheme = THEME_KEYS.includes(body.albumTheme) ? body.albumTheme : undefined;
  await repo().updateUser(user.id, { city, albumTheme });
  const fresh = (await repo().userById(user.id))!;
  return json({ ok: true, awarded: [], me: await meSnapshot(fresh) });
}
