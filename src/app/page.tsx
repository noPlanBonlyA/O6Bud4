import type { Metadata } from "next";
import { IntroPage } from "@/views/intro/IntroPage";

export const metadata: Metadata = { title: "OG Buda · обзор сайта за минуту" };
export default function Page() {
  return <IntroPage />;
}
