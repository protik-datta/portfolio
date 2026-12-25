import type { Portfolio } from "@/lib/portfolio";
import { ContactInfo } from "./ContactInfo";
import { ContactForm } from "./ContactForm";
import s from "../Closing.module.css";

export function ContactSection({
  contact,
  services,
}: {
  contact: Portfolio["contact"];
  services: string[];
}) {
  const { title } = contact;
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={s.chapter}
    >
      <div className={s.inner}>
        <svg
          className={s.flourish}
          width="300"
          height="80"
          preserveAspectRatio="none"
          viewBox="0 0 300 80"
          aria-hidden
          fill="none"
          stroke="currentColor"
        >
          <path d="M0 0C0 56 131 19 199 27S292 65 222 60S125 10 65 31Q0 49 0 80" />
        </svg>
        <div className={s.contact}>
          <div>
            <h2 id="contact-heading">
              {title.prefix} <span>{title.highlight}</span>
            </h2>
            <p>{title.subtitle}</p>
          </div>
          <ContactForm copy={contact.form} services={services} />
          <ContactInfo contact={contact} />
        </div>
      </div>
    </section>
  );
}
