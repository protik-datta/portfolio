"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminRequest, jsonRequest } from "./api";

type Message = {
  _id: string;
  name: string;
  email: string;
  message: string;
  service?: string;
  read: boolean;
  createdAt: string;
};
type InboxPage = { messages: Message[]; hasMore: boolean };

export function Inbox() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { data: result, error: loadError, refetch } = useQuery({
    queryKey: ["inbox", page],
    queryFn: ({ signal }) => adminRequest<InboxPage>(`/inbox?page=${page}`, { signal }),
  });
  const mark = useMutation({
    mutationFn: (message: Message) =>
      adminRequest(
        `/inbox/${message._id}`,
        jsonRequest("PATCH", { read: !message.read }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["inbox"] }),
  });
  const error = loadError?.message || mark.error?.message;

  return (
    <div className="grid gap-3">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}{" "}
          {loadError && <button type="button" className="underline" onClick={() => void refetch()}>Retry</button>}
        </p>
      )}
      {!result && !error && (
        <p role="status" className="text-sm text-muted-foreground">
          Loading messages…
        </p>
      )}
      {result?.messages.length === 0 && (
        <p className="text-sm text-muted-foreground">No messages yet.</p>
      )}
      {result?.messages.map((item) => (
        <article
          key={item._id}
          className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="break-words font-semibold">{item.name}</h3>
              <a
                className="break-all text-sm text-primary"
                href={`mailto:${item.email}`}
              >
                {item.email}
              </a>
            </div>
            <time
              dateTime={item.createdAt}
              className="text-sm text-muted-foreground"
            >
              {new Date(item.createdAt).toLocaleString()}
            </time>
          </div>
          {item.service && (
            <p className="mt-3 text-sm font-medium break-words text-primary">
              Service · {item.service}
            </p>
          )}
          <p className="my-4 whitespace-pre-wrap break-words text-sm">
            {item.message}
          </p>
          <div className="flex items-center gap-3 text-xs">
            <span
              className={
                item.read
                  ? "text-muted-foreground"
                  : "font-semibold text-primary"
              }
            >
              {item.read ? "Read" : "Unread"}
            </span>
            <button
              type="button"
              disabled={mark.isPending}
              onClick={() => mark.mutate(item)}
              className="rounded-md border border-border px-2.5 py-1.5 hover:bg-card-hover disabled:opacity-60"
            >
              {item.read ? "Mark unread" : "Mark read"}
            </button>
          </div>
        </article>
      ))}
      {result && (page > 1 || result.hasMore) && (
        <div className="flex items-center justify-between p-2 text-sm">
          <button
            type="button"
            disabled={page === 1 || mark.isPending}
            onClick={() => setPage(page - 1)}
            className="disabled:opacity-40"
          >
            Previous
          </button>
          <span>Page {page}</span>
          <button
            type="button"
            disabled={!result.hasMore || mark.isPending}
            onClick={() => setPage(page + 1)}
            className="disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
