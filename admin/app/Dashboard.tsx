"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ExternalLink, Inbox as InboxIcon, LayoutDashboard, LogOut, Save } from "lucide-react";
import defaults from "@/data/portfolio.json";
import type { Portfolio } from "@/lib/portfolio";
import { adminRequest, jsonRequest, type SavedContent } from "./api";
import { EditorField, type FieldValue } from "./EditorFields";
import { GithubOptions } from "./GithubOptions";
import { Inbox } from "./Inbox";
import { Overview } from "./Overview";

const groups = [
  ["sections", "Section order & visibility"],
  ["layout", "Header & footer"],
  ["navItems", "Navigation"],
  ["site", "Site identity"],
  ["hero", "Hero"],
  ["about", "About"],
  ["skills", "Skills"],
  ["projects", "Projects"],
  ["github", "GitHub"],
  ["services", "Services"],
  ["contact", "Contact"],
  ["notFound", "404 page"],
  ["theme", "Theme colors"],
  ["seo", "SEO & sharing"],
] as const;
type Group = (typeof groups)[number][0];
type View = Group | "overview" | "inbox";
const contentKey = ["portfolio-content"];
const primaryViews = [
  ["overview", "Overview", LayoutDashboard],
  ["inbox", "Contact inbox", InboxIcon],
] as const;

export function Dashboard({ initial }: { initial: SavedContent }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [draft, setDraft] = useState<SavedContent | null>(null);
  const [view, setView] = useState<View>("overview");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const { data: saved, error: contentError, refetch } = useQuery({
    queryKey: contentKey,
    queryFn: ({ signal }) => adminRequest<SavedContent>("/content", { signal }),
    initialData: initial,
  });
  const { content } = draft ?? saved;
  const group = view === "overview" || view === "inbox" ? undefined : view;
  const selected = primaryViews.find(([key]) => key === view)?.[1] ??
    groups.find(([key]) => key === view)?.[1];

  function edit(change: (current: Portfolio) => Portfolio) {
    setDraft((previous) => {
      const base = previous ?? saved;
      return { ...base, content: change(base.content) };
    });
    setStatus("");
    setError("");
  }

  function startRequest() {
    setStatus("");
    setError("");
  }

  const save = useMutation({
    mutationFn: ({ content, revision }: SavedContent) =>
      adminRequest<SavedContent>("/content", jsonRequest("PUT", { content, revision })),
    onMutate: async () => {
      startRequest();
      await queryClient.cancelQueries({ queryKey: contentKey });
    },
    onSuccess: ({ content, revision, updatedAt }) => {
      queryClient.setQueryData(contentKey, { content, revision, updatedAt });
      if (content.site.githubUser !== saved.content.site.githubUser)
        void queryClient.invalidateQueries({ queryKey: ["github-options"] });
      setDraft(null);
      setStatus("Portfolio published.");
    },
    onError: (error) => setError(error.message),
  });

  const uploadImage = useMutation({
    mutationFn: async (file: File) => {
      if (file.size > 5 * 1024 * 1024)
        throw new Error("Choose an image up to 5 MB.");
      return adminRequest<{ url: string }>("/uploads", {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
    },
    onMutate: startRequest,
    onError: (error) => setError(error.message),
  });

  async function upload(file: File, change: (url: string) => void) {
    uploadImage.mutate(file, {
      onSuccess: ({ url }) => {
        change(url);
        setStatus("Image uploaded. Publish the portfolio to use it.");
      },
    });
  }

  const signOut = useMutation({
    mutationFn: () => adminRequest("/logout", { method: "POST" }),
    onMutate: async () => {
      startRequest();
      await queryClient.cancelQueries();
    },
    onSuccess: () => {
      router.replace("/login");
    },
    onError: (error) => setError(error.message),
  });
  const busy = save.isPending || uploadImage.isPending || signOut.isPending;

  const navClass = (key: View) =>
    `flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${view === key ? "bg-primary/15 font-medium text-primary" : "text-muted-foreground hover:bg-card-hover hover:text-foreground"}`;

  return (
    <>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <h1 className="text-lg font-semibold tracking-tight">
            Portfolio admin
          </h1>
          <div className="flex items-center gap-4 text-sm">
            <a
              href={saved.content.site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-10 items-center gap-1.5 text-muted-foreground hover:text-primary"
            >
              View portfolio <ExternalLink size={14} />
            </a>
            <button
              type="button"
              onClick={() => signOut.mutate()}
              disabled={busy}
              className="flex min-h-10 items-center gap-1.5 text-muted-foreground hover:text-primary disabled:opacity-50"
            >
              <LogOut size={15} /> {signOut.isPending ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <label className="grid gap-2 text-sm font-medium lg:hidden">
          Workspace section
          <select
            className="min-h-11 w-full rounded-lg border border-input bg-card px-3 text-foreground"
            value={view}
            onChange={(event) => setView(event.target.value as View)}
          >
            {primaryViews.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            <optgroup label="Portfolio editors">
              {groups.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </optgroup>
          </select>
        </label>
        <nav
          aria-label="Admin tools"
          className="sticky top-6 hidden max-h-[calc(100dvh-3rem)] gap-1 self-start overflow-y-auto rounded-xl border border-border bg-card p-2 lg:grid"
        >
          {primaryViews.map(([key, label, Icon]) => (
            <button key={key} type="button" className={navClass(key)}
              aria-current={view === key ? "page" : undefined} onClick={() => setView(key)}
            >
              <Icon size={16} aria-hidden="true" /> {label}
            </button>
          ))}
          <p className="mt-2 border-t border-border px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">Portfolio editors</p>
          {groups.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={navClass(key)}
              aria-current={view === key ? "page" : undefined}
              onClick={() => setView(key)}
            >
              {label}
            </button>
          ))}
        </nav>
        <main className="min-w-0">
          <div className="sticky top-0 z-10 mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/95 py-3">
            <h2 className="text-2xl font-semibold tracking-tight">{selected}</h2>
            {(group || draft) && (
              <div className="flex flex-wrap items-center gap-3">
                {draft && !save.isPending && (
                  <span className="text-xs text-muted-foreground">Unpublished changes</span>
                )}
                <button
                  type="button"
                  className="primary-button disabled:opacity-45"
                  disabled={!draft || busy}
                  onClick={() => draft && save.mutate(draft)}
                >
                  <Save size={16} aria-hidden="true" /> {save.isPending ? "Publishing…" : "Publish changes"}
                </button>
              </div>
            )}
          </div>
          {uploadImage.isPending && <p role="status" className="mb-4 text-sm text-muted-foreground">Uploading image…</p>}
          {status && (
            <p role="status" className="mb-4 text-sm text-primary">
              {status}
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="mb-4 whitespace-pre-wrap rounded-lg border border-destructive/40 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {contentError && (
            <p role="alert" className="mb-4 text-sm text-destructive">
              Could not refresh published content.{" "}
              <button type="button" className="underline" onClick={() => void refetch()}>Retry</button>
            </p>
          )}
          {view === "overview" && (
            <Overview saved={saved} openSections={() => setView("sections")} openProjects={() => setView("projects")} openInbox={() => setView("inbox")} />
          )}
          {view === "inbox" && (
            <Inbox />
          )}
          {group && (
            <fieldset
              key={group}
              disabled={busy}
              className="min-w-0 rounded-xl border border-border bg-card p-4 disabled:opacity-70 sm:p-6"
            >
              {group === "github" && (
                <GithubOptions
                  selected={content.github.featuredRepos}
                  change={(featuredRepos) => {
                    edit((current) => ({
                      ...current,
                      github: { ...current.github, featuredRepos },
                    }));
                  }}
                />
              )}
              <EditorField
                name={
                  group === "sections" || group === "navItems"
                    ? (selected ?? group)
                    : ""
                }
                value={content[group] as FieldValue}
                template={defaults[group]}
                path={group}
                change={(value) => {
                  edit((current) => ({ ...current, [group]: value }));
                }}
                upload={upload}
              />
            </fieldset>
          )}
        </main>
      </div>
    </>
  );
}
