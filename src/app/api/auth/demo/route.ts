import { NextResponse } from "next/server";
import { DEMO_DATA } from "@/shared/config/site";
import { setSession } from "@/shared/server/auth";
import { createDemoUser, withMe } from "@/shared/server/service";

/** Быстрый вход для показа: новый аккаунт-Бригадир (1 620 Авторитета). На боевом запуске выключен. */
export async function POST() {
  if (!DEMO_DATA) return NextResponse.json({ error: "Демо-вход выключен" }, { status: 404 });
  const user = await createDemoUser();
  await setSession(user.id);
  return withMe(user, []);
}
