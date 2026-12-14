import type { Metadata } from "next";
import { ClubPage } from "@/views/club/ClubPage";

export const metadata: Metadata = { title: "Паспорт и ранги · OG Buda" };
export default function Page() {
  return <ClubPage />;
}
