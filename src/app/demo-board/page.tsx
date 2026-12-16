import type { Metadata } from "next";
import { DemoBoardPage } from "@/views/demo-board/DemoBoardPage";

export const metadata: Metadata = { title: "Доска демок" };
export default function Page() {
  return <DemoBoardPage />;
}
