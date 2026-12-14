"use client";
import { useEffect } from "react";
import { refreshMe } from "@/entities/session/model";
import { initTheme } from "@/features/theme/model";

export function Providers() {
  useEffect(() => {
    initTheme();
    refreshMe();
  }, []);
  return null;
}
