"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { demoLogin, session } from "@/entities/session/model";
import { setTheme } from "@/features/theme/model";

/** Сценарий «показать за 60 секунд»: /?demo=1 */
interface Step {
  path: string;
  hint: string;
  run: (h: Helpers) => Promise<void>;
}

interface Helpers {
  sleep: (ms: number) => Promise<void>;
  click: (sel: string) => Promise<void>;
  type: (sel: string, text: string) => Promise<void>;
  scrollTo: (sel: string) => Promise<void>;
  waitFor: (fn: () => boolean, timeout?: number) => Promise<void>;
}

const q = (s: string) => document.querySelector<HTMLElement>(`[data-demo="${s}"]`) ?? document.querySelector<HTMLElement>(s);

const STEPS: Step[] = [
  { path: "/home", hint: "Главная: чёрно-красная база, крупно OG BUDA", run: async (h) => { setTheme("base"); window.scrollTo({ top: 0 }); await h.sleep(3200); } },
  { path: "/home", hint: "Клик по FREERIO 2 — весь сайт становится фиолетовым", run: async (h) => { await h.click("theme-freerio2"); await h.sleep(2800); } },
  { path: "/home", hint: "SZN — красно-чёрный, как джерси на обложке", run: async (h) => { await h.click("theme-szn"); await h.sleep(2600); } },
  {
    path: "/home",
    hint: "Входим как Бригадир: 1 620 Авторитета",
    run: async (h) => {
      if (!session.get().me) await demoLogin();
      await h.sleep(2200);
    },
  },
  {
    path: "/home",
    hint: "«Позови в свой город» → +50 к рангу, город подрос",
    run: async (h) => {
      await h.scrollTo("#call-city");
      await h.type("city-input", "Омск");
      await h.sleep(600);
      await h.click("city-submit");
      await h.sleep(3400);
    },
  },
  {
    path: "/listen",
    hint: "Комната прослушивания: комментарии всплывают на своей секунде",
    run: async (h) => {
      window.scrollTo({ top: 0 });
      await h.click("speed-8");
      await h.click("listen-play");
      await h.sleep(4200);
    },
  },
  {
    path: "/listen",
    hint: "Пишем свой — он прикрепляется к текущей секунде и сразу виден всем",
    run: async (h) => {
      await h.type("comment-input", "родные, это оно");
      await h.sleep(500);
      await h.click("comment-send");
      await h.sleep(2600);
    },
  },
  {
    path: "/listen",
    hint: "На 80% открывается оценка. Ставим 10 — своя строка в killfeed",
    run: async (h) => {
      await h.waitFor(() => !!q("rate-10") && !(q("rate-10") as HTMLButtonElement).disabled, 25000);
      await h.scrollTo("rate-10");
      await h.click("rate-10");
      await h.sleep(800);
      window.scrollTo({ top: 0, behavior: "smooth" });
      await h.sleep(3200);
    },
  },
  {
    path: "/club",
    hint: "Паспорт ОПГ → PNG 1080×1920 для сторис",
    run: async (h) => {
      await h.sleep(1800);
      await h.scrollTo("passport-export");
      await h.click("passport-export");
      await h.sleep(3000);
    },
  },
  {
    path: "/artist",
    hint: "А вот что из этого получает сам Буда",
    run: async (h) => {
      await h.sleep(3000);
      window.scrollTo({ top: document.body.scrollHeight * 0.55, behavior: "smooth" });
      await h.sleep(4500);
    },
  },
];

const KEY = "ogb-demo-step";

export function DemoDirector() {
  const params = useSearchParams();
  const path = usePathname();
  const router = useRouter();
  const [step, setStep] = useState<number | null>(null);
  const running = useRef<number | null>(null);
  const cancelled = useRef(false);

  // старт по ?demo=1
  useEffect(() => {
    if (params.get("demo") === "1") {
      sessionStorage.setItem(KEY, "0");
      cancelled.current = false;
      setStep(0);
      router.replace("/home");
    } else {
      const s = sessionStorage.getItem(KEY);
      if (s !== null) setStep(Number(s));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (step === null) return;
    if (step >= STEPS.length) {
      sessionStorage.removeItem(KEY);
      setStep(null);
      return;
    }
    const s = STEPS[step];
    if (path !== s.path) {
      router.push(s.path);
      return;
    }
    if (running.current === step) return;
    running.current = step;

    const sleep = (ms: number) =>
      new Promise<void>((res, rej) => setTimeout(() => (cancelled.current ? rej(new Error("stop")) : res()), ms));
    const helpers: Helpers = {
      sleep,
      waitFor: async (fn, timeout = 10000) => {
        const start = Date.now();
        while (!fn()) {
          if (Date.now() - start > timeout) return;
          await sleep(250);
        }
      },
      click: async (sel) => {
        await helpers.waitFor(() => !!q(sel), 5000);
        q(sel)?.click();
      },
      scrollTo: async (sel) => {
        await helpers.waitFor(() => !!q(sel), 5000);
        q(sel)?.scrollIntoView({ behavior: "smooth", block: "center" });
        await sleep(700);
      },
      type: async (sel, text) => {
        await helpers.waitFor(() => !!q(sel), 5000);
        const el = q(sel) as HTMLInputElement;
        el.focus();
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
        for (let i = 1; i <= text.length; i++) {
          setter.call(el, text.slice(0, i));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          await sleep(70);
        }
      },
    };

    s.run(helpers)
      .then(() => {
        const next = step + 1;
        sessionStorage.setItem(KEY, String(next));
        setStep(next);
      })
      .catch(() => {});
  }, [step, path, router]);

  function stop() {
    cancelled.current = true;
    sessionStorage.removeItem(KEY);
    setStep(null);
  }

  const cur = step !== null && step < STEPS.length ? STEPS[step] : null;

  return (
    <AnimatePresence>
      {cur && (
        <motion.div
          key="demo"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-4 left-4 z-[85] w-[min(92vw,380px)] border border-accent bg-bg/95 p-4 shadow-2xl backdrop-blur"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            <span>Демо · шаг {step! + 1}/{STEPS.length}</span>
            <button onClick={stop} className="min-h-11 px-2 hover:text-text">Остановить</button>
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={step} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-[15px] leading-snug">
              {cur.hint}
            </motion.p>
          </AnimatePresence>
          <div className="mt-3 h-1 bg-line">
            <div className="h-full bg-accent transition-[width] duration-500" style={{ width: `${((step! + 1) / STEPS.length) * 100}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
