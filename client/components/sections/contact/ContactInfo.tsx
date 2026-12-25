"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import type { Portfolio } from "@/lib/portfolio";
import s from "../Closing.module.css";

type Contact = Portfolio["contact"];

function CopyEmail({ email, copy }: { email: string; copy: Contact }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copyEmail}
        onBlur={() => setState("idle")}
        aria-label={copy.copyLabel}
        title={copy.copyLabel}
      >
        {state === "copied" ? (
          <Check size={18} aria-hidden />
        ) : (
          <Copy size={18} aria-hidden />
        )}
      </button>
      <span role="status">
        {state === "copied"
          ? copy.copiedLabel
          : state === "error"
            ? copy.copyError
            : ""}
      </span>
    </>
  );
}

export function ContactInfo({ contact }: { contact: Contact }) {
  return (
    <address aria-label={contact.infoLabel} className={s.address}>
      {contact.channels.map(({ iconKey, href, label, value }, i) => (
        <div key={i}>
          <span>{label}</span>
          {href ? <a href={href}>{value}</a> : <p>{value}</p>}
          {iconKey === "mail" && (
            <CopyEmail
              email={
                href?.toLowerCase().startsWith("mailto:")
                  ? href.slice(7)
                  : value
              }
              copy={contact}
            />
          )}
        </div>
      ))}
    </address>
  );
}
