import { redirect } from "next/navigation";

/** Старый адрес главной */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = new URLSearchParams(await searchParams).toString();
  redirect(q ? `/?${q}` : "/");
}
