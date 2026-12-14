import bcrypt from "bcryptjs";
import { repo } from "@/shared/server/repo";
import { setSession } from "@/shared/server/auth";
import { fail, withMe } from "@/shared/server/service";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const user = await repo().userByNick(String(body.nick ?? "").trim());
  if (!user?.passwordHash || !(await bcrypt.compare(String(body.password ?? ""), user.passwordHash)))
    return fail("Неверный ник или пароль", 401);
  await setSession(user.id);
  return withMe(user, []);
}
