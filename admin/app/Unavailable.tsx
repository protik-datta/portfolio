"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function Unavailable() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <main className="mx-auto grid max-w-xl gap-4 px-5 py-16">
      <h1 className="text-2xl font-semibold">Portfolio admin</h1>
      <p role="alert" className="text-muted-foreground">
        The dashboard could not load. Check that the portfolio API is running and the database has been seeded.
      </p>
      <button
        type="button"
        className="primary-button justify-self-start disabled:opacity-50"
        onClick={() => startTransition(() => router.refresh())}
        disabled={pending}
      >
        {pending ? "Retrying…" : "Try again"}
      </button>
    </main>
  );
}
