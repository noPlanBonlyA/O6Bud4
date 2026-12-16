import type { Metadata } from "next";
import { ArtistPage } from "@/views/artist/ArtistPage";

export const metadata: Metadata = { title: "Зачем это Буде" };
export default function Page() {
  return <ArtistPage />;
}
