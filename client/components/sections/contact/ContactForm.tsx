"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import type { Portfolio } from "@/lib/portfolio";
import s from "../Closing.module.css";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "sending" | "success" | "error" | "limited";

export function ContactForm({
  copy,
  services,
}: {
  copy: Portfolio["contact"]["form"];
  services: string[];
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const busy = status === "sending";

  function field(name: Field) {
    return {
      id: "contact-" + name,
      name,
      required: true,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? "error-" + name : undefined,
    };
  }

  function error(name: Field) {
    return (
      errors[name] && (
        <span id={"error-" + name} className={s.error}>
          {errors[name]}
        </span>
      )
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const invalid: Errors = {};
    const email = String(data.get("email")).trim();
    if (!String(data.get("name")).trim()) invalid.name = copy.nameError;
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !form.querySelector<HTMLInputElement>("#contact-email")?.validity.valid
    )
      invalid.email = copy.emailError;
    if (!String(data.get("message")).trim())
      invalid.message = copy.messageError;
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) {
      setStatus("idle");
      form.querySelector<HTMLElement>("#contact-" + first)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/portfolio/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429) {
        setStatus("limited");
        return;
      }
      if (
        response.status !== 201 ||
        (await response.json()).received !== true
      ) {
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      className={s.form}
      aria-labelledby="contact-form-title"
      onSubmit={submit}
      noValidate
      method="post"
      onChange={(event) => {
        if (status !== "idle" && !busy) setStatus("idle");
        const name = event.target.getAttribute("name") as Field;
        if (errors[name]) setErrors({ ...errors, [name]: undefined });
      }}
    >
      <h3 id="contact-form-title">{copy.title}</h3>
      <fieldset disabled={busy} aria-busy={busy}>
        <div>
          <label htmlFor="contact-name">{copy.nameLabel}</label>
          <input
            {...field("name")}
            maxLength={120}
            autoComplete="name"
            placeholder={copy.namePlaceholder}
          />
          {error("name")}
        </div>
        <div>
          <label htmlFor="contact-email">{copy.emailLabel}</label>
          <input
            {...field("email")}
            type="email"
            maxLength={254}
            autoComplete="email"
            placeholder={copy.emailPlaceholder}
          />
          {error("email")}
        </div>
        {!!services.length && (
          <div>
            <label htmlFor="contact-service">{copy.serviceLabel}</label>
            <select id="contact-service" name="service" defaultValue="">
              <option value="">{copy.servicePlaceholder}</option>
              {services.map((title, i) => (
                <option key={i} value={title}>
                  {title}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="contact-message">{copy.messageLabel}</label>
          <textarea
            {...field("message")}
            maxLength={5000}
            rows={4}
            placeholder={copy.messagePlaceholder}
          />
          {error("message")}
        </div>
        <div className="sr-only" aria-hidden="true">
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-label={copy.websiteLabel}
          />
        </div>
        <button type="submit" disabled={busy}>
          {busy ? copy.submittingLabel : copy.submitLabel}
          {busy ? (
            <LoaderCircle size={19} className={s.loader} aria-hidden />
          ) : (
            <ArrowUpRight size={19} aria-hidden />
          )}
        </button>
      </fieldset>
      <div role="status" aria-live="polite" aria-atomic="true">
        {busy && <span className="sr-only">{copy.submittingLabel}</span>}
        {status === "success" && (
          <p>
            <strong>{copy.successTitle}</strong> {copy.successMessage}
          </p>
        )}
      </div>
      <div role="alert">
        {(status === "error" || status === "limited") && (
          <p>
            <strong>{copy.errorTitle}</strong>{" "}
            {status === "limited" ? copy.rateLimitError : copy.errorMessage}
          </p>
        )}
      </div>
    </form>
  );
}
