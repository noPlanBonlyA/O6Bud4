import { repo } from "@/shared/server/repo";
import { json } from "@/shared/server/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const r = repo();
  try {
    await r.cityVotes();
    return json({ ok: true, storage: r.kind });
  } catch (e) {
    return json({ ok: false, storage: r.kind, error: String(e) }, 500);
  }
}
