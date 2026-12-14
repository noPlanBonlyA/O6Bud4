import type { Metadata } from "next";
import { ListenPage } from "@/views/listen/ListenPage";

export const metadata: Metadata = { title: "Слушать · OG Buda" };
export default function Page() {
  return <ListenPage />;
}
