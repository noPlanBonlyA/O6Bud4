import type { Metadata } from "next";
import { TourPage } from "@/views/tour/TourPage";

export const metadata: Metadata = { title: "Выезды · OG Buda" };
export default function Page() {
  return <TourPage />;
}
