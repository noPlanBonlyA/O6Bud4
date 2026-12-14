import { NextResponse, type NextRequest } from "next/server";

/**
 * Basic auth на весь сайт: обложки и фото принадлежат артисту и лейблу.
 * Включается, если в окружении задан SITE_PASSWORD (логин — SITE_USER, по умолчанию "buda").
 */
export function middleware(req: NextRequest) {
  const pass = process.env.SITE_PASSWORD;
  if (!pass) return NextResponse.next();
  const user = process.env.SITE_USER || "buda";
  const header = req.headers.get("authorization");
  if (header?.startsWith("Basic ")) {
    try {
      const [u, p] = atob(header.slice(6)).split(":");
      if (u === user && p === pass) return NextResponse.next();
    } catch {
      /* noop */
    }
  }
  return new NextResponse("Закрытое демо", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="OG Buda demo", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/((?!_next/static|favicon.ico).*)"],
};
