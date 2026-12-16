import type { Metadata } from "next";
import { AlbumsPage } from "@/views/albums/AlbumsPage";

export const metadata: Metadata = { title: "Альбомы" };
export default function Page() {
  return <AlbumsPage />;
}
