"use client";
import { DEMO_DATA } from "@/shared/config/site";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { api } from "@/shared/api/client";
import { applyResult, authModal, closeAuth, demoLogin } from "@/entities/session/model";
import { Button } from "@/shared/ui/kit";
import { IconClose } from "@/shared/ui/icons";

export function AuthModal() {
  const { open, reason } = authModal.use();
  const [mode, setMode] = useState<"register" | "login">("register");
  const [nick, setNick] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const r = mode === "register" ? await api.register({ nick, password, city }) : await api.login({ nick, password });
      applyResult(r);
      closeAuth();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function demo() {
    setBusy(true);
    try {
      await demoLogin();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const input = "min-h-12 w-full border border-line bg-bg px-4 text-[15px] outline-none placeholder:text-muted focus:border-accent";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuth}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Паспорт ОПГ"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md border border-line bg-surface p-6 sm:p-8"
          >
            <button onClick={closeAuth} className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center text-muted hover:text-text" aria-label="Закрыть">
              <IconClose />
            </button>
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">{reason ?? "Вступить в ОПГ"}</div>
            <h3 className="font-head mt-2 text-[30px] leading-none">{mode === "register" ? "Паспорт ОПГ" : "С возвращением"}</h3>
            <p className="mt-2 text-[14px] text-muted">
              {mode === "register" ? "Регистрация — сразу +50 к Авторитету." : "Ник и пароль, как при регистрации."}
            </p>

            {DEMO_DATA && (
              <>
                <Button onClick={demo} disabled={busy} className="mt-6 w-full" data-demo="demo-login">
                  Войти как Бригадир · демо
                </Button>
                <div className="my-5 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  <span className="h-px flex-1 bg-line" /> или <span className="h-px flex-1 bg-line" />
                </div>
              </>
            )}

            <form onSubmit={submit} className="space-y-3">
              <input className={input} placeholder="Ник" value={nick} onChange={(e) => setNick(e.target.value)} autoComplete="username" required />
              <input className={input} placeholder="Пароль" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} required />
              {mode === "register" && <input className={input} placeholder="Город" value={city} onChange={(e) => setCity(e.target.value)} />}
              {err && <div className="text-[13px] text-signal">{err}</div>}
              <Button variant="line" type="submit" disabled={busy} className="w-full">
                {mode === "register" ? "Зарегистрироваться" : "Войти"}
              </Button>
            </form>
            <button
              onClick={() => { setMode(mode === "register" ? "login" : "register"); setErr(""); }}
              className="mt-3 min-h-11 w-full text-[13px] text-muted underline-offset-4 hover:text-text hover:underline"
            >
              {mode === "register" ? "Уже есть паспорт? Войти" : "Нет паспорта? Регистрация"}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
