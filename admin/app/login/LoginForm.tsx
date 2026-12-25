"use client";

import type { FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { adminRequest, jsonRequest } from "../api";

const input =
  "w-full rounded-lg border border-input bg-background px-3 py-2.5 focus:outline-2 focus:outline-ring";

export function LoginForm() {
  const router = useRouter();
  const signIn = useMutation({
    mutationFn: (fields: FormData) =>
      adminRequest("/login", jsonRequest("POST", Object.fromEntries(fields))),
    onSuccess: () => router.replace("/"),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    signIn.mutate(new FormData(event.currentTarget));
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <label className="grid gap-1.5 text-sm">
        Email
        <input
          name="email"
          type="email"
          maxLength={254}
          autoComplete="username"
          required
          className={input}
        />
      </label>
      <label className="grid gap-1.5 text-sm">
        Password
        <input
          name="password"
          type="password"
          maxLength={128}
          autoComplete="current-password"
          required
          className={input}
        />
      </label>
      {signIn.error && (
        <p role="alert" className="text-sm text-destructive">
          {signIn.error.message}
        </p>
      )}
      <button type="submit" className="primary-button mt-2" disabled={signIn.isPending}>
        {signIn.isPending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
