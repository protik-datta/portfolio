"use client";

import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { FlowBuilder } from "./FlowBuilder";
import type { ProjectItem } from "@/types/portfolio";
import defaults from "@/data/portfolio.json";
import projectOptions from "@/data/project-options.json";
import signatures from "@/data/project-signatures.json";

export type FieldValue =
  string | number | boolean | FieldValue[] | { [key: string]: FieldValue };
type FieldObject = { [key: string]: FieldValue };
type Props = {
  name: string;
  value: FieldValue;
  template?: FieldValue;
  path: string;
  change: (value: FieldValue) => void;
  upload: (file: File, onSuccess: (url: string) => void) => Promise<void>;
};

const input =
  "w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-2 focus:outline-ring";
const action =
  "inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs hover:bg-card-hover disabled:opacity-35";
const icons = [
  ...new Set(
    defaults.skills.categories.flatMap((category) => [
      category.icon,
      ...category.skills.map(({ icon }) => icon),
    ]),
  ),
].sort();
const itemTemplates: Record<string, FieldValue> = {
  "github.manual.repositories": {
    name: "",
    url: "",
    description: "",
    language: "",
    stars: 0,
    forks: 0,
    updatedAt: "",
    createdAt: "",
  },
  "github.manual.contributions": { date: "", count: 0, level: 0 },
};
const newCustom = {
  title: { prefix: "", highlight: "", subtitle: "" },
  paragraphs: [] as string[],
  image: "",
  imageAlt: "",
};

const visibleLists = /^(?:navItems|about\.highlights|skills\.categories(?:\.\d+\.skills)?|services\.items|contact\.(?:channels|socials)|projects\.items\.\d+\.features|github\.manual\.repositories)$/;

function displayName(name: string) {
  return name
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/-/g, " ")
    .replace(/^./, (first) => first.toUpperCase());
}

function isObject(value: FieldValue | undefined): value is FieldObject {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function blank(value: FieldValue): FieldValue {
  if (Array.isArray(value)) return [];
  if (isObject(value))
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, blank(entry)]),
    );
  if (typeof value === "string") return "";
  return value;
}

function itemLabel(value: FieldValue, index: number) {
  if (!isObject(value)) return `Item ${index + 1}`;
  return (
    ([value.title, value.label, value.name, value.id].find(
      (entry) => typeof entry === "string" && entry,
    ) as string | undefined) ?? `Item ${index + 1}`
  );
}

function newItem(
  path: string,
  template: FieldValue,
  items: FieldValue[],
): FieldValue {
  if (path === "sections") {
    let next = items.length + 1;
    while (
      items.some((item) => isObject(item) && item.id === `section-${next}`)
    )
      next++;
    return { id: `section-${next}`, visible: true, custom: newCustom };
  }
  const value = blank(template);
  if (!isObject(value)) return value;
  if (visibleLists.test(path)) value.visible = true;
  if ("id" in value && typeof value.id === "number") {
    value.id =
      Math.max(
        0,
        ...items.map((item) =>
          isObject(item) && typeof item.id === "number" ? item.id : 0,
        ),
      ) + 1;
  }
  for (const key of ["icon", "iconKey", "accentColor"]) {
    if (isObject(template) && key in template) value[key] = template[key];
  }
  if (path === "projects.items") {
    value.category = "";
    value.flowType = "";
    value.scenes = defaults.projects.items[0].scenes;
    value.seo = defaults.projects.indexSeo;
  }
  if (path === "projects.illustrations.wardrobe" && isObject(template)) {
    value.shape = template.shape;
  }
  return value;
}

function optionValues(name: string, path: string) {
  if (/^projects\.items\.\d+\.style\./.test(path))
    return ["", ...projectOptions[name as keyof typeof projectOptions]];
  if (name === "signature" && path.startsWith("projects.items."))
    return ["", ...signatures];
  if (name === "icon" && path.startsWith("skills.")) return icons;
  if (name === "indexing") return ["inherit", "index", "noindex"];
  if (/^projects\.illustrations\.wardrobe\.\d+\.shape$/.test(path))
    return ["polo", "dress", "jacket", "tee", "beanie", "hat"];
  if (path === "seo.manifest.display") return ["fullscreen", "standalone", "minimal-ui", "browser"];
  if (path === "seo.crawlers.maxImagePreview") return ["none", "standard", "large"];
  if (path === "seo.sitemap.changeFrequency") return ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"];
  if (path === "seo.openGraphType") return ["website", "article", "profile"];
  if (path === "seo.twitterCard") return ["summary", "summary_large_image"];
  if (name !== "iconKey") return null;
  if (path.startsWith("about.")) return ["code", "ux", "engineering"];
  if (path.startsWith("services."))
    return ["layers", "briefcase", "cart", "app", "plug", "server", "gauge"];
  if (path.startsWith("contact.channels."))
    return ["mail", "phone", "location"];
  return ["github", "linkedin", "twitter", "instagram"];
}

export function EditorField({
  name,
  value,
  template,
  path,
  change,
  upload,
}: Props) {
  const label =
    name === "demoUrl"
      ? "Live demo URL"
      : name === "demoStatus"
        ? "Message when live URL is empty"
        : displayName(name);
  if (Array.isArray(value)) {
    const example = Array.isArray(template) ? template[0] : undefined;
    const entryTemplate = example ?? itemTemplates[path] ?? "";
    const isSections = path === "sections";
    const isScenes = /^projects\.items\.\d+\.scenes$/.test(path);

    function move(index: number, shift: number) {
      if (!Array.isArray(value)) return;
      const items = [...value];
      const [item] = items.splice(index, 1);
      items.splice(index + shift, 0, item);
      change(items);
    }

    return (
      <div className="grid gap-3">
        <h3 className="font-medium">{label}</h3>
        {value.map((item, index) => {
          const title = itemLabel(item, index);
          const builtIn = isScenes || (isSections && isObject(item) && !item.custom);
          return (
            <div
              key={index}
              className="rounded-xl border border-border bg-background/40 p-3 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="break-words text-sm font-medium">{title}</span>
                  {isObject(item) && item.visible === false && (
                    <span className="text-xs text-muted-foreground">Hidden</span>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    className={action}
                    aria-label={`Move ${title} up`}
                    disabled={!index}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    className={action}
                    aria-label={`Move ${title} down`}
                    disabled={index === value.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown size={15} />
                  </button>
                  {!builtIn && (
                    <button
                      type="button"
                      className={action}
                      aria-label={`Remove ${title}`}
                      onClick={() =>
                        change(value.filter((_, current) => current !== index))
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-3">
                <EditorField
                  name={isObject(item) ? "" : title}
                  value={item}
                  template={
                    isSections && isObject(item) && item.custom
                      ? { id: "", visible: true, custom: newCustom }
                      : entryTemplate
                  }
                  path={`${path}.${index}`}
                  change={(entry) =>
                    change(
                      value.map((current, position) =>
                        position === index ? entry : current,
                      ),
                    )
                  }
                  upload={upload}
                />
              </div>
            </div>
          );
        })}
        {!isScenes && <button
          type="button"
          className={`${action} justify-self-start`}
          onClick={() =>
            change([...value, newItem(path, entryTemplate, value)])
          }
        >
          <Plus size={15} /> {isSections ? "Add custom section" : "Add item"}
        </button>}
      </div>
    );
  }

  if (isObject(value)) {
    const project = /^projects\.items\.\d+$/.test(path)
      ? (value as unknown as ProjectItem)
      : undefined;
    const fields = Object.entries(value).filter(
      ([key]) =>
        key !== "id" ||
        (!/^projects\.items\.\d+\.scenes\.\d+$/.test(path) &&
          (!/^sections\.\d+$/.test(path) || Boolean(value.custom))),
    );
    return (
      <div className="grid gap-4">
        {name && <h3 className="font-medium">{label}</h3>}
        <div
          className={
            name
              ? "grid gap-4 border-l border-border pl-3 sm:pl-5"
              : "grid gap-4"
          }
        >
          {fields.map(([key, entry]) => {
            if (project) {
              if (key === "flowType") return null;
              if (
                project.flowType &&
                ["signature", "sample", "sampleValues"].includes(key)
              )
                return null;
              if (key === "flow")
                return (
                  <FlowBuilder
                    key={key}
                    project={project}
                    change={(patch) => change({ ...value, ...patch })}
                  />
                );
            }
            return (
              <EditorField
                key={key}
                name={key}
                value={entry}
                template={isObject(template) ? template[key] : undefined}
                path={path ? `${path}.${key}` : key}
                change={(next) => change({ ...value, [key]: next })}
                upload={upload}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (typeof value === "boolean")
    return (
      <label className="flex items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={value}
          onChange={(event) => change(event.target.checked)}
          className="size-4 accent-primary"
        />
        {name === "visible" ? "Show on the public site" : label}
      </label>
    );

  const options = optionValues(name, path);
  const multiline =
    value.toString().length > 100 ||
    /description|paragraph|summary|message|subtitle|offer|solves|receives/i.test(
      path,
    );
  const canUpload =
    ["image", "mobileImage", "logoImage", "avatar", "appleIcon", "icon192", "icon512"].includes(name) ||
    path === "seo.icon";
  const isHex =
    path.startsWith("theme.accents.") ||
    /^(themeColorDark|themeColorLight|accentColor)$/.test(name);

  return (
    <div className="grid gap-2">
      <label className="grid gap-1.5 text-sm">
        {label}
        {options ? (
          <select
            className={input}
            value={value}
            onChange={(event) => change(event.target.value)}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {option || (name === "signature" ? "None" : "Automatic")}
              </option>
            ))}
          </select>
        ) : multiline && typeof value === "string" && !canUpload ? (
          <textarea
            className={input}
            value={value}
            rows={3}
            onChange={(event) => change(event.target.value)}
          />
        ) : (
          <input
            className={input}
            type={
              typeof value === "number"
                ? "number"
                : isHex
                  ? "color"
                  : ["date", "updatedAt", "createdAt"].includes(name)
                    ? "date"
                    : "text"
            }
            value={value}
            step={typeof value === "number" && name === "priority" ? 0.1 : undefined}
            onChange={(event) =>
              change(
                typeof value === "number"
                  ? Number(event.target.value)
                  : event.target.value,
              )
            }
          />
        )}
      </label>
      {canUpload && (
        <label
          className={`${action} w-fit cursor-pointer focus-within:outline-2 focus-within:outline-ring`}
        >
          <Upload size={15} /> Upload image
          <input
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void upload(file, change);
            }}
          />
        </label>
      )}
    </div>
  );
}
