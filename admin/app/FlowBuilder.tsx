"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";
import options from "@/data/flow-options.json";
import { suggestedFlow } from "@/lib/project-flow";
import { FlowPreview } from "@/components/sections/projects/FlowPreview";
import type { FlowStep, ProjectItem } from "@/types/portfolio";

type ProjectFlow = Pick<
  ProjectItem,
  "flow" | "flowType" | "tags" | "signature"
>;
const input =
  "block w-full min-w-0 mt-1 rounded-lg border border-input bg-background px-3 py-2";
const button =
  "inline-flex items-center gap-2 rounded-md border border-border p-2 hover:bg-card-hover disabled:opacity-35";

export function FlowBuilder({
  project,
  change,
}: {
  project: ProjectFlow;
  change: (patch: Partial<ProjectFlow>) => void;
}) {
  const { flow, flowType, tags, signature } = project;
  const visibleSteps = flow.filter((step) => step.visible !== false);
  const [replay, setReplay] = useState(0);
  const suggestion = suggestedFlow(tags);
  const animation = flowType && flowType !== "auto" ? flowType : suggestion;

  function update(i: number, patch: Partial<FlowStep>) {
    change({
      flow: flow.map((step, index) =>
        index === i ? { ...step, ...patch } : step,
      ),
    });
  }

  function move(i: number, offset: number) {
    const steps = [...flow];
    [steps[i], steps[i + offset]] = [steps[i + offset], steps[i]];
    change({ flow: steps });
    setReplay(replay + 1);
  }

  return (
    <fieldset className="grid min-w-0 gap-4 border-y border-border py-4 text-sm">
      <legend className="pr-3 text-base font-medium">How it works</legend>
      <label>
        Animation
        <select
          className={input}
          value={flowType ?? ""}
          onChange={(e) =>
            change({ flowType: e.target.value as ProjectFlow["flowType"] })
          }
        >
          <option value="">
            {signature ? "Handcrafted · " + signature : "Text only"}
          </option>
          <option value="auto">
            Automatic · {options.types[suggestion]} (from tags)
          </option>
          {Object.entries(options.types).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {flowType && (
        <p className="text-muted-foreground" role="status">
          {visibleSteps.length} of {flow.length} steps visible. With fewer than three visible steps, the site shows a text list. Suggested from tags ·{" "}
          {options.types[suggestion]}
        </p>
      )}
      <div
        className={flowType ? "grid items-start gap-5 xl:grid-cols-2" : "grid"}
      >
        <div className="grid min-w-0 gap-4">
          {flow.map((step, i) => (
            <div
              key={i}
              className="grid min-w-0 gap-3 rounded-xl border border-border p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-1">
                Step {i + 1}
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label={`Move step ${i + 1} up`}
                    disabled={!i}
                    className={button}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move step ${i + 1} down`}
                    disabled={i === flow.length - 1}
                    className={button}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove step ${i + 1}`}
                    className={button}
                    onClick={() =>
                      change({ flow: flow.filter((_, n) => n !== i) })
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <label>
                Title
                <input
                  className={input}
                  value={step.title}
                  required
                  maxLength={180}
                  onChange={(e) => update(i, { title: e.target.value })}
                />
              </label>
              <label>
                Text
                <textarea
                  className={input}
                  value={step.description}
                  rows={3}
                  maxLength={2500}
                  onChange={(e) => update(i, { description: e.target.value })}
                />
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={step.visible !== false}
                  onChange={(event) => update(i, { visible: event.target.checked })}
                  className="size-4 accent-primary"
                />
                Show step {i + 1} on the public site
              </label>
              {flowType && (
                <>
                  <label>
                    Icon
                    <select
                      className={input}
                      value={step.icon ?? "arrow"}
                      onChange={(e) => update(i, { icon: e.target.value })}
                    >
                      {options.icons.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Sample label
                    <input
                      className={input}
                      value={step.sampleLabel ?? ""}
                      maxLength={48}
                      onChange={(e) =>
                        update(i, { sampleLabel: e.target.value })
                      }
                    />
                  </label>
                </>
              )}
            </div>
          ))}
          <button
            type="button"
            disabled={!!flowType && flow.length >= 5}
            className={button + " justify-self-start"}
            onClick={() =>
              change({
                flow: [
                  ...flow,
                  {
                    title: "",
                    description: "",
                    icon: "arrow",
                    sampleLabel: "",
                  },
                ],
              })
            }
          >
            <Plus size={15} /> Add step
          </button>
        </div>
        {flowType && (
          <aside className="min-w-0 xl:sticky xl:top-6 xl:max-h-[90vh] xl:overflow-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              Live preview
              <button
                type="button"
                disabled={visibleSteps.length < 3}
                className={button + " motion-reduce:hidden"}
                onClick={() => setReplay(replay + 1)}
              >
                <RotateCcw size={15} /> Replay
              </button>
            </div>
            {visibleSteps.length >= 3 && flow.length <= 5 && (
              <FlowPreview
                key={replay + "-" + visibleSteps.length}
                steps={visibleSteps}
                type={animation}
              />
            )}
          </aside>
        )}
      </div>
    </fieldset>
  );
}
