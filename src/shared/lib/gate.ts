/** Закрытый доступ к демо: cookie с хэшем пароля. Работает и в edge-middleware, и в route handlers. */
export const GATE_COOKIE = "ogb_gate";

export async function gateToken(pass: string): Promise<string> {
  const salt = process.env.AUTH_SECRET || "ogb-dev-secret";
  const data = new TextEncoder().encode(`gate:${pass}:${salt}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Только относительные пути внутри сайта — без открытых редиректов. */
export function safeNext(v: unknown): string {
  const s = typeof v === "string" ? v : "/";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/";
}
