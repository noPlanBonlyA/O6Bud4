import type { Metadata } from "next";
import { DemoBoardPage } from "@/views/demo-board/DemoBoardPage";

export const metadata: Metadata = { title: "Доска демок · OG Buda" };
export default function Page() {
  return <DemoBoardPage />;
}
