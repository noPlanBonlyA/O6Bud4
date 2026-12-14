import { setSession } from "@/shared/server/auth";
import { createDemoUser, withMe } from "@/shared/server/service";

/** Быстрый вход для показа: новый аккаунт-Бригадир (1 620 Авторитета) с историей начислений */
export async function POST() {
  const user = await createDemoUser();
  await setSession(user.id);
  return withMe(user, []);
}
