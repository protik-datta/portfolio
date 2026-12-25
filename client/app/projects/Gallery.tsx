"use client";

import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Capture } from "@/components/sections/projects/Screens";
import { indexPath, projectPath } from "@/lib/projects";
import type { ProjectItem } from "@/types/portfolio";
import s from "./Index.module.css";

type Entry = Pick<
  ProjectItem,
  "slug" | "title" | "description" | "tags" | "category" | "image" | "imageAlt"
> & { number: string };
type Props = { items: Entry[]; all: string; more: string; open: string; filter: string };

function facets(item: Entry) {
  return item.category ? [item.category] : item.tags;
}

// Measure only on a filter change. Keep the signature in its own gutter
// while surviving titles move from their previous positions.
function useReorder(items: Entry[]) {
  const list = useRef<HTMLOListElement>(null);
  const previous = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const root = list.current!;
    const rows = Array.from(root.querySelectorAll("li"));
    const positions = new Map(rows.map((row) => [row.id, row.offsetTop]));
    const old = previous.current;
    previous.current = positions;
    if (!old.size || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    rows.forEach((row) => {
      const delta =
        (old.get(row.id) ?? positions.get(row.id)! + 20) -
        positions.get(row.id)!;
      row.style.setProperty(
        "--shift",
        Math.max(-180, Math.min(delta, 180)) + "px",
      );
    });
    root.dataset.moving = "";
    return () => {
      delete root.dataset.moving;
    };
  }, [items]);
  return list;
}

export function Gallery({ items, all, more, open, filter: filterLabel }: Props) {
  const categories = useMemo(
    () => Array.from(new Set(items.flatMap(facets))),
    [items],
  );
  const query = useSearchParams().get("category") ?? "";
  const filter = categories.includes(query) ? query : "";
  const visible = useMemo(
    () =>
      filter ? items.filter((item) => facets(item).includes(filter)) : items,
    [filter, items],
  );
  const list = useReorder(visible);
  const [active, setActive] = useState("");
  const current = visible.find((item) => item.slug === active) ?? visible[0];

  function select(value: string) {
    if (value === filter) return;
    setActive("");
    window.history.pushState(
      null,
      "",
      value ? indexPath + "?category=" + encodeURIComponent(value) : indexPath,
    );
  }

  return (
    <>
      <div className={s.tools}>
        <div className={s.filters}>
          {["", ...categories.slice(0, 4)].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === filter}
              onClick={() => select(name)}
            >
              {name || all}
            </button>
          ))}
          {!!categories.length && (
            <label className={s.select} data-extra={categories.length > 4}>
              <span>
                {filter && !categories.slice(0, 4).includes(filter)
                  ? filter
                  : more}
              </span>
              <select
                aria-label={filterLabel}
                value={filter}
                onChange={(e) => select(e.target.value)}
              >
                <option value="">{all}</option>
                {categories.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              <ChevronDown aria-hidden size={16} />
            </label>
          )}
        </div>
        <output>
          {String(visible.length).padStart(2, "0")} /{" "}
          {String(items.length).padStart(2, "0")}
        </output>
      </div>
      <div className={s.gallery}>
        <div className={s.spine}>
          <svg
            className={s.thread}
            viewBox="0 0 80 100"
            fill="none"
            aria-hidden
          >
            <path
              d="M78 1C47 1 17 20 32 38S59 16 34 24S9 60 9 100"
              stroke="currentColor"
            />
          </svg>
          <ol className={s.list} ref={list}>
            {visible.map((item, i) => (
              <li
                key={item.slug}
                id={item.slug}
                style={{ "--order": Math.min(i, 7) } as CSSProperties}
              >
                <a
                  href={projectPath(item)}
                  data-active={item === current}
                  onMouseEnter={() => setActive(item.slug)}
                  onFocus={() => setActive(item.slug)}
                >
                  <span className={s.dot} aria-hidden />
                  <span className={s.number}>{item.number}</span>
                  <div>
                    <h2 style={{ viewTransitionName: "project-" + item.slug }}>
                      {item.title}
                    </h2>
                    <p>{item.category || item.tags.slice(0, 3).join(" · ")}</p>
                    {item.description && (
                      <p className={s.summary}>{item.description}</p>
                    )}
                  </div>
                  <ArrowUpRight size={22} aria-hidden />
                </a>
              </li>
            ))}
          </ol>
        </div>
        <aside className={s.preview}>
          <a key={current.slug} href={projectPath(current)}>
            {current.image && (
              <div className={s.capture}>
                <Capture src={current.image} alt={current.imageAlt} />
              </div>
            )}
            <strong>{current.title}</strong>
            <p>{current.description}</p>
            <span>
              {open} <ArrowUpRight aria-hidden size={17} />
            </span>
          </a>
        </aside>
      </div>
    </>
  );
}
