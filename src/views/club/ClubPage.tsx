"use client";
import Image from "@/shared/ui/Pic";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { api } from "@/shared/api/client";
import { applyResult, guarded, logout, openAuth, session } from "@/entities/session/model";
import { THEMES, themeByKey, type ThemeKey } from "@/shared/config/themes";
import { RANKS, RULES } from "@/features/points/model";
import { exportNodePng } from "@/shared/lib/exportPng";
import { Bar, Button, Container, fmt, Kicker } from "@/shared/ui/kit";
import { IconDownload, IconUser } from "@/shared/ui/icons";
import { toast } from "@/shared/ui/toast";

const PHOTO_KEY = "ogb-passport-photo";

function useRotatingQr(seed: string) {
  const [url, setUrl] = useState("");
  const [left, setLeft] = useState(30);
  useEffect(() => {
    let alive = true;
    const gen = async () => {
      const window = Math.floor(Date.now() / 30000);
      const data = `ogbuda://pass/${seed}/${window}`;
      const u = await QRCode.toDataURL(data, { margin: 0, width: 280, color: { dark: "#000000", light: "#ffffff" } });
      if (alive) setUrl(u);
    };
    gen();
    const tick = setInterval(() => {
      const s = 30 - (Math.floor(Date.now() / 1000) % 30);
      setLeft(s);
      if (s === 30) gen();
    }, 1000);
    return () => {
      alive = false;
      clearInterval(tick);
    };
  }, [seed]);
  return { url, left };
}

export function ClubPage() {
  const me = session.use((s) => s.me);
  const [nick, setNick] = useState("");
  const [city, setCity] = useState("");
  const [album, setAlbum] = useState<ThemeKey>("szn");
  const [photo, setPhoto] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const qr = useRotatingQr(me?.user.id ?? "guest");

  useEffect(() => {
    if (!me) return;
    setNick(me.user.nick);
    setCity(me.user.city ?? "");
    if (me.user.albumTheme) setAlbum(me.user.albumTheme as ThemeKey);
  }, [me]);
  useEffect(() => {
    try {
      setPhoto(localStorage.getItem(PHOTO_KEY));
    } catch {}
  }, []);

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const img = new window.Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.onload = () => {
        // ужимаем до 600px, чтобы влезть в localStorage
        const c = document.createElement("canvas");
        const s = Math.min(1, 600 / Math.max(img.width, img.height));
        c.width = img.width * s;
        c.height = img.height * s;
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL("image/jpeg", 0.85);
        setPhoto(url);
        try {
          localStorage.setItem(PHOTO_KEY, url);
        } catch {}
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(f);
  }

  async function save() {
    const r = await guarded(() => api.updateMe({ city, albumTheme: album }), "Паспорт выдаётся после регистрации");
    if (r) {
      applyResult(r);
      toast({ title: "Паспорт обновлён", tone: "plain" });
    }
  }

  async function exportPng() {
    if (!cardRef.current) return;
    await exportNodePng(cardRef.current, `pasport-opg-${nick || "rodnoy"}.png`);
    toast({ title: "PNG 1080×1920 сохранён", sub: "Можно в сторис", tone: "plain" });
  }

  async function act(action: "daily" | "concert_qr" | "meetup") {
    const src = action === "concert_qr" ? "c-demo-scan" : action === "meetup" ? "meet-demo" : undefined;
    const r = await guarded(() => api.points({ action, sourceId: src }), "Нужен паспорт");
    if (r) {
      applyResult(r);
      if (r.duplicate) toast({ title: "Уже засчитано", sub: "Повторно не начисляется", tone: "plain" });
    }
  }

  const th = themeByKey(album);
  const input = "min-h-12 w-full border border-line bg-bg px-4 text-[15px] outline-none placeholder:text-muted focus:border-accent";

  return (
    <Container className="pt-10 sm:pt-16">
      <Kicker>Клуб</Kicker>
      <h1 className="font-head mt-3 text-[clamp(44px,10vw,140px)] leading-[0.85]">Паспорт ОПГ</h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* Форма */}
        <div className="space-y-4">
          {!me && (
            <div className="border border-accent p-5">
              <p className="text-[15px]">Паспорт выдаётся своим. Регистрация — +50 к Авторитету.</p>
              <Button className="mt-4" onClick={() => openAuth()}>Получить паспорт</Button>
            </div>
          )}
          <label className="block">
            <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Ник</span>
            <input className={input} value={nick} onChange={(e) => setNick(e.target.value)} readOnly={!!me} placeholder="Твой ник" />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Город</span>
            <input className={input} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Тюмень" />
          </label>
          <div>
            <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Альбом жизни</span>
            <div className="grid grid-cols-5 gap-2">
              {THEMES.filter((t) => t.key !== "base").map((t) => (
                <button
                  key={t.key}
                  onClick={() => setAlbum(t.key)}
                  aria-pressed={album === t.key}
                  title={t.title}
                  className={"relative aspect-square overflow-hidden outline-offset-2 " + (album === t.key ? "outline outline-2 outline-accent" : "opacity-70 hover:opacity-100")}
                >
                  <Image src={t.cover} alt={t.title} fill sizes="80px" className={"object-cover " + (t.grayscale ? "grayscale" : "")} />
                </button>
              ))}
            </div>
            <div className="mt-2 text-[13px] text-muted">{th.title}</div>
          </div>
          <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 border border-dashed border-line text-[13px] uppercase tracking-[0.1em] text-muted hover:border-accent hover:text-text">
            <IconUser width={18} height={18} /> {photo ? "Заменить фото" : "Загрузить фото"}
            <input type="file" accept="image/*" className="sr-only" onChange={onPhoto} />
          </label>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={save} disabled={!me}>Сохранить</Button>
            <Button variant="line" onClick={exportPng} data-demo="passport-export">
              <IconDownload width={18} height={18} /> PNG для сторис
            </Button>
          </div>
        </div>

        {/* Превью паспорта 9:16 */}
        <div className="mx-auto w-full max-w-[360px]">
          <div ref={cardRef} data-theme={album} className="relative aspect-[9/16] w-full overflow-hidden bg-bg text-text">
            <Image src={th.hero} alt="" fill sizes="360px" className="object-cover opacity-50" style={{ filter: "var(--hero-filter)" }} />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,var(--bg)_62%)]" />
            <div className="relative flex h-full flex-col p-6">
              <div className="flex items-start justify-between">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em]">Паспорт ОПГ<br />№ {(me?.user.id ?? "00000000").slice(0, 8).toUpperCase()}</div>
                <div className="font-unb text-[16px] font-black uppercase leading-none">OG<span className="text-accent">BUDA</span></div>
              </div>
              <div className="mt-auto">
                <div className="relative h-28 w-24 overflow-hidden border-2 border-accent bg-surface">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt="Фото в паспорте" className="h-full w-full object-cover grayscale" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted"><IconUser width={36} height={36} /></div>
                  )}
                </div>
                <div className="font-head mt-4 break-words text-[34px] leading-none">{nick || "Родной"}</div>
                <dl className="mt-4 grid grid-cols-2 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                  <dt className="text-muted">Город</dt><dd>{city || "—"}</dd>
                  <dt className="text-muted">Ранг</dt><dd className="text-accent">{me?.rank ?? "Новенький"}</dd>
                  <dt className="text-muted">Авторитет</dt><dd>{fmt(me?.authority ?? 0)}</dd>
                  <dt className="text-muted">Альбом жизни</dt><dd>{th.title}</dd>
                </dl>
                <div className="mt-5 flex items-end justify-between gap-3">
                  <div className="bg-white p-2">
                    {qr.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={qr.url} alt="QR для входа" className="h-24 w-24" />
                    ) : (
                      <div className="h-24 w-24" />
                    )}
                  </div>
                  <div className="text-right font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    QR обновится
                    <br />
                    через <span className="text-text tabular-nums">{qr.left}</span> с
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ранги */}
      <section className="mt-24">
        <Kicker>Ранги</Kicker>
        <h2 className="font-head mt-3 text-[clamp(34px,7vw,84px)] leading-[0.92]">{me ? me.rank : "Новенький"}</h2>
        {me && (
          <div className="mt-6 max-w-2xl">
            <div className="flex justify-between font-mono text-[12px] uppercase tracking-[0.12em] text-muted">
              <span>{fmt(me.authority)} Авторитета · {fmt(me.chips)} Фишек</span>
              <span>{me.nextRank ? `до «${me.nextRank}» ${fmt(me.left)}` : "максимум"}</span>
            </div>
            <Bar value={me.progress} className="mt-2 h-2" />
          </div>
        )}
        <ol className="mt-8 grid gap-px bg-line sm:grid-cols-5">
          {RANKS.map((r) => {
            const cur = me?.rank === r.title;
            return (
              <li key={r.key} className={"bg-bg p-4 " + (cur ? "outline outline-2 -outline-offset-2 outline-accent" : "")}>
                <div className="font-mono text-[11px] tabular-nums text-muted">{r.key === "og" ? "топ-50 · 10 000+" : fmt(r.min)}</div>
                <div className={"font-head mt-6 text-[22px] leading-none " + (cur ? "text-accent" : "")}>{r.title}</div>
              </li>
            );
          })}
        </ol>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <Kicker>Быстрые действия (демо)</Kicker>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="line" onClick={() => act("daily")}>Отметиться за день · +5</Button>
              <Button variant="line" onClick={() => act("concert_qr")}>Скан QR на концерте · +300</Button>
              <Button variant="line" onClick={() => act("meetup")}>Сходка · +100</Button>
            </div>
            <div className="mt-8 border border-line">
              <div className="grid grid-cols-[1fr_auto] border-b border-line px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                <span>Действие</span><span>Авторитет</span>
              </div>
              {(Object.keys(RULES) as (keyof typeof RULES)[])
                .filter((k) => k !== "seed")
                .map((k) => (
                  <div key={k} className="grid grid-cols-[1fr_auto] gap-3 border-b border-line px-4 py-2 text-[13px] last:border-0">
                    <span>{RULES[k].label}{RULES[k].cap ? <span className="text-muted"> · до {RULES[k].cap} {RULES[k].window === "season" ? "за сезон" : RULES[k].window === "week" ? "в неделю" : "за релиз"}</span> : null}</span>
                    <span className="font-mono text-accent">
                      {k === "freestyle" ? "30 / 500 / 2 000" : k === "transfer" ? "200 + ставка×3" : `+${RULES[k].authority}`}
                    </span>
                  </div>
                ))}
            </div>
          </div>
          <div>
            <Kicker>История начислений</Kicker>
            {me ? (
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {me.ledger.map((e) => (
                  <li key={e.id} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 py-2.5 text-[13px]">
                    <span className="font-mono text-[11px] text-muted">{new Date(e.createdAt).toLocaleDateString("ru-RU")}</span>
                    <span>{RULES[e.action]?.label ?? e.action}</span>
                    <span className="font-mono text-accent">+{e.authority}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-[14px] text-muted">Войди, чтобы увидеть журнал.</p>
            )}
            {me && (
              <button onClick={logout} className="mt-6 min-h-11 font-mono text-[11px] uppercase tracking-[0.16em] text-muted hover:text-text">
                Выйти из аккаунта
              </button>
            )}
          </div>
        </div>
      </section>
    </Container>
  );
}
