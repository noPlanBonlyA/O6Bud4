import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, gateToken, safeNext } from "@/shared/lib/gate";

export const dynamic = "force-dynamic";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function page(next: string, error = false) {
  const html = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>OG Buda · закрытый показ</title>
<style>
*{box-sizing:border-box;margin:0}
body{min-height:100dvh;display:flex;flex-direction:column;background:#0b0b0b;color:#f2efe9;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{flex:1;display:flex;align-items:center;justify-content:center;padding:24px}
.card{width:100%;max-width:380px}
.kick{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#e3262f;font-weight:700}
h1{font-size:44px;line-height:1;margin:12px 0 10px;font-weight:900;letter-spacing:-.02em;text-transform:uppercase}
p{color:#a7a29a;font-size:15px}
form{margin-top:28px;display:flex;flex-direction:column;gap:12px}
label{font-size:13px;color:#a7a29a}
input{height:52px;padding:0 16px;border-radius:10px;border:1px solid #2c2a27;background:#151413;color:#f2efe9;font-size:17px;outline:none}
input:focus{border-color:#e3262f}
button{height:52px;border:0;border-radius:10px;background:#e3262f;color:#fff;font-size:16px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;cursor:pointer}
button:hover{filter:brightness(1.1)}
.err{color:#ff6b6b;font-size:14px}
footer{padding:20px 24px;font-size:12px;color:#6f6a63;text-align:center;border-top:1px solid #1d1c1a}
</style></head><body>
<main><div class="card">
<div class="kick">Родные</div>
<h1>OG Buda</h1>
<p>Закрытый показ нового сайта. Введи пароль, который тебе прислали.</p>
<form method="post" action="/gate">
<input type="hidden" name="next" value="${esc(next)}">
<label for="p">Пароль</label>
<input id="p" name="password" type="password" autocomplete="current-password" autofocus required>
${error ? '<div class="err">Пароль не подошёл, попробуй ещё раз</div>' : ""}
<button type="submit">Войти</button>
</form>
</div></main>
<footer>Концепт сайта · закрытый показ · фото и обложки © артист и лейбл</footer>
</body></html>`;
  return new NextResponse(html, {
    status: error ? 401 : 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function GET(req: NextRequest) {
  return page(safeNext(req.nextUrl.searchParams.get("next")));
}

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const next = safeNext(form.get("next"));
  const pass = process.env.SITE_PASSWORD;
  if (!pass) return NextResponse.redirect(new URL(next, req.url), 303);
  if (form.get("password") !== pass) return page(next, true);
  const res = NextResponse.redirect(new URL(next, req.url), 303);
  res.cookies.set(GATE_COOKIE, await gateToken(pass), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
