import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, gateToken } from "@/shared/lib/gate";

/**
 * Закрытое демо: обложки и фото принадлежат артисту и лейблу.
 * Включается, если задан SITE_PASSWORD. Вход — через страницу /gate (cookie),
 * для curl/скриптов дополнительно принимается Basic auth (логин SITE_USER, по умолчанию "buda").
 */
export async function middleware(req: NextRequest) {
  const pass = process.env.SITE_PASSWORD;
  if (!pass) return NextResponse.next();

  const { pathname, search } = req.nextUrl;
  if (pathname === "/gate") return NextResponse.next();

  const cookie = req.cookies.get(GATE_COOKIE)?.value;
  if (cookie && cookie === (await gateToken(pass))) return NextResponse.next();

  const header = req.headers.get("authorization");
  if (header?.startsWith("Basic ")) {
    try {
      const raw = atob(header.slice(6));
      const i = raw.indexOf(":");
      const u = raw.slice(0, i);
      const p = raw.slice(i + 1);
      if (u === (process.env.SITE_USER || "buda") && p === pass) return NextResponse.next();
    } catch {
      /* noop */
    }
  }

  if (pathname.startsWith("/api/") || pathname.startsWith("/_next/")) {
    return NextResponse.json({ error: "Закрытое демо" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/gate";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|favicon.ico).*)"],
};
