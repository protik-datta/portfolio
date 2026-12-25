import { memo } from "react";
import { ArrowDownRight } from "lucide-react";
import type { Portfolio } from "@/lib/portfolio";
import type { ServiceItem } from "@/types/portfolio";
import s from "../Closing.module.css";

export const ServiceDetails = memo(function ServiceDetails({
  service,
  content,
  contactVisible,
}: {
  service: ServiceItem;
  content: Portfolio["services"];
  contactVisible: boolean;
}) {
  function discuss() {
    const select = document.getElementById("contact-service");
    if (select instanceof HTMLSelectElement && !select.matches(":disabled")) {
      select.value = service.title;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  return (
    <>
      <p className={s.offer}>{service.offer}</p>
      <dl>
        {service.solves && (
          <div>
            <dt>{content.solvesLabel}</dt>
            <dd>{service.solves}</dd>
          </div>
        )}
        {service.receives && (
          <div>
            <dt>{content.receivesLabel}</dt>
            <dd>{service.receives}</dd>
          </div>
        )}
        {!!service.tech.length && (
          <div>
            <dt>{content.stackLabel}</dt>
            <dd>
              <ul>
                {service.tech.map((tech, i) => (
                  <li key={i}>{tech}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>
      {contactVisible && (
        <a className={s.discuss} href={content.cta.href} onClick={discuss}>
          {content.cta.label} <ArrowDownRight size={20} aria-hidden />
        </a>
      )}
    </>
  );
});
