"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, FolderOpen, Inbox, Layers } from "lucide-react";
import { adminRequest, type SavedContent } from "./api";

const date = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

type InboxSummary = { total: number; unread: number };

export function Overview({
  saved,
  openSections,
  openProjects,
  openInbox,
}: {
  saved: SavedContent;
  openSections: () => void;
  openProjects: () => void;
  openInbox: () => void;
}) {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["inbox", "summary"],
    queryFn: ({ signal }) => adminRequest<InboxSummary>("/inbox/summary", { signal }),
  });
  const { content, revision, updatedAt } = saved;
  const projectSection = content.sections.find(({ id }) => id === "projects");
  const visibleProjects = projectSection?.visible
    ? content.projects.items.filter(({ visible }) => visible).length
    : 0;
  const cards = [
    { title: "Visible homepage sections", value: content.sections.filter(({ visible }) => visible).length, action: "Manage sections", open: openSections, Icon: Layers },
    { title: "Published projects", value: visibleProjects, action: "Manage projects", open: openProjects, Icon: FolderOpen },
    { title: "Unread messages", value: data?.unread ?? (isPending ? "Loading…" : "Unavailable"), action: "Open inbox", open: openInbox, Icon: Inbox },
  ];

  return (
    <div className="grid gap-5">
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6" aria-labelledby="published-site">
        <p className="mb-2 text-sm text-primary">Published portfolio</p>
        <h3 id="published-site" className="text-xl font-semibold break-words sm:text-2xl">{content.site.name}</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Revision {revision}{updatedAt && <> · <time dateTime={updatedAt}>{date.format(new Date(updatedAt))} UTC</time></>}
        </p>
      </section>
      <div className="grid gap-3 md:grid-cols-3">
        {cards.map(({ title, value, action, open, Icon }) => (
          <section key={title} className="min-w-0 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <Icon size={16} className="shrink-0 text-primary" aria-hidden="true" />
              <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
            </div>
            <p className="mt-3 text-2xl font-semibold tabular-nums" aria-live="polite">{value}</p>
            <button type="button" className="mt-2 inline-flex min-h-10 items-center gap-2 text-sm text-primary hover:underline" onClick={open}>
              {action} <ArrowRight size={14} aria-hidden="true" />
            </button>
          </section>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          Could not load the inbox summary.{" "}
          <button type="button" className="underline" onClick={() => void refetch()}>Retry</button>
        </p>
      )}
    </div>
  );
}
