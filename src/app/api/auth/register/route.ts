import bcrypt from "bcryptjs";
import { repo } from "@/shared/server/repo";
import { setSession } from "@/shared/server/auth";
import { award, fail, uid, withMe } from "@/shared/server/service";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const nick = String(body.nick ?? "").trim();
  const password = String(body.password ?? "");
  const city = String(body.city ?? "").trim() || null;
  if (!/^[\p{L}\p{N}_.\-]{3,20}$/u.test(nick)) return fail("Ник: 3–20 символов, буквы, цифры, _ . -");
  if (password.length < 6) return fail("Пароль — минимум 6 символов");
  const user = await repo().createUser({
    id: uid(),
    nick,
    passwordHash: await bcrypt.hash(password, 10),
    city,
    albumTheme: null,
    isDemo: false,
  });
  if (!user) return fail("Такой ник уже занят", 409);
  await setSession(user.id);
  const awarded = await award(user, { action: "register", sourceId: "register" });
  return withMe(user, awarded);
}
