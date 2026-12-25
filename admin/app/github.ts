"use server";

import { cookies } from "next/headers";
import type { Portfolio } from "@/lib/portfolio";
import { getGitHubData, refreshGitHub } from "@/lib/github";
import { adminApiUrl } from "../paths";

export async function githubOptions(refresh = false) {
  const cookie = (await cookies()).get(
    process.env.NODE_ENV === "production" ? "__Host-portfolio_session" : "portfolio_session",
  );
  if (!cookie) return { error: "Sign in to manage GitHub." };

  // Authorize each invocation, using only the published account on the server.
  const response = await fetch(adminApiUrl("/content"), {
    headers: { Cookie: `${cookie.name}=${cookie.value}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);
  if (!response?.ok) return { error: "Could not verify your admin session." };
  const { content }: { content: Portfolio } = await response.json();
  const login = content.site.githubUser;
  try {
    const data = refresh ? await refreshGitHub(login) : await getGitHubData(login);
    if (data) return {
      login, updatedAt: data.updatedAt,
      names: data.repos.map(repo => repo.name).sort(),
      warning: !process.env.GITHUB_TOKEN?.trim() ? "GITHUB_TOKEN is missing." : "",
    };
  } catch {
    // Do not send upstream errors to the browser.
  }
  return { error: "GitHub is unavailable. Check GITHUB_TOKEN and try again. Saved data is unchanged." };
}
