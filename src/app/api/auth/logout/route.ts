import { clearSession } from "@/shared/server/auth";
import { json } from "@/shared/server/service";

export async function POST() {
  await clearSession();
  return json({ ok: true });
}
