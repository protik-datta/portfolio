import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminApiUrl } from "../paths";
import type { SavedContent } from "./api";
import { Dashboard } from "./Dashboard";
import { Unavailable } from "./Unavailable";

export default async function AdminPage() {
  const cookie = (await cookies()).get(
    process.env.NODE_ENV === "production"
      ? "__Host-portfolio_session"
      : "portfolio_session",
  );
  if (!cookie) redirect("/login");

  const response = await fetch(adminApiUrl("/content"), {
    headers: { Cookie: `${cookie.name}=${cookie.value}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);

  if (response?.status === 401) redirect("/login");
  const initial: SavedContent | null = response?.ok
    ? await response.json().catch(() => null)
    : null;
  return initial ? <Dashboard initial={initial} /> : <Unavailable />;
}
