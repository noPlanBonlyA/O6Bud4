import type { Metadata } from "next";
import { HomePage } from "@/views/home/HomePage";

export const metadata: Metadata = { title: "Главная · OG Buda" };

export default function Page() {
  return <HomePage />;
}
