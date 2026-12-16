"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "@/shared/api/client";
import type { CityDTO } from "@/shared/api/types";
import { applyResult, guarded } from "@/entities/session/model";
import { Bar, Button, fmt } from "@/shared/ui/kit";
import { IconPin } from "@/shared/ui/icons";
import { toast } from "@/shared/ui/toast";

export function CallCity({ compact = false }: { compact?: boolean }) {
  const [cities, setCities] = useState<CityDTO[]>([]);
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);
  const [hit, setHit] = useState<string | null>(null);

  useEffect(() => {
    api.cities().then((r) => setCities(r.cities)).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!city.trim()) return;
    setBusy(true);
    const r = await guarded(() => api.callCity(city), "Чтобы позвать в город, нужен паспорт");
    setBusy(false);
    if (r) {
      applyResult(r);
      setCities(r.cities);
      setHit(r.city.id);
      setCity("");
      toast({ title: `${r.city.name} подрос`, sub: "Голос учтён на карте выездов", tone: "plain" });
    }
  }

  const top = cities.slice(0, compact ? 5 : 6);
  const max = Math.max(1, ...top.map((c) => c.votes));

  return (
    <div className="@container min-w-0 border border-line bg-surface p-5 sm:p-7" id="call-city">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        <IconPin width={16} height={16} /> Позови в свой город
      </div>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 @2xl:flex-row">
        <label className="sr-only" htmlFor="cc-city">Город</label>
        <input
          id="cc-city"
          data-demo="city-input"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Твой город"
          list="cc-cities"
          className="min-h-12 min-w-0 flex-1 border border-line bg-bg px-4 text-[15px] outline-none placeholder:text-muted focus:border-accent"
        />
        <datalist id="cc-cities">
          {["Омск", "Сургут", "Тюмень", "Новосибирск", "Краснодар", "Якутск", "Иркутск", "Владивосток", "Мурманск", "Калининград"].map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <Button type="submit" disabled={busy} data-demo="city-submit" className="w-full text-center @2xl:w-auto @2xl:shrink-0">
          Хочу концерт здесь · +50 к рангу
        </Button>
      </form>
      <ul className="mt-6 space-y-3">
        {top.map((c, i) => (
          <motion.li key={c.id} layout className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-x-3 gap-y-1.5">
            <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
            <span className={"text-[14px] " + (hit === c.id ? "text-accent" : "")}>{c.name}</span>
            <span className="font-mono text-[12px] tabular-nums text-muted">{fmt(c.votes)}</span>
            <span />
            <Bar value={c.votes / max} className="col-span-2" />
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
