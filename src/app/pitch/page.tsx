import type { Metadata } from "next";
import { IntroPage } from "@/views/intro/IntroPage";

export const metadata: Metadata = { title: "Обзор сайта за минуту", robots: { index: false } };
export default function Page() {
  return <IntroPage />;
}
