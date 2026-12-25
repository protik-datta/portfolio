"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { githubOptions } from "./github";

const githubKey = ["github-options"];

export function GithubOptions({ selected, change }: {
  selected: string[];
  change: (names: string[]) => void;
}) {
  const queryClient = useQueryClient();
  const { data, isPending, error } = useQuery({
    queryKey: githubKey,
    queryFn: () => githubOptions(),
  });
  const refresh = useMutation({
    mutationFn: async () => {
      const result = await githubOptions(true);
      if (result.error) throw new Error(result.error);
      return result;
    },
    onSuccess: (result) => queryClient.setQueryData(githubKey, result),
  });
  const busy = isPending || refresh.isPending;
  const message = refresh.error?.message || error?.message ||
    (refresh.isSuccess ? "GitHub data refreshed." : data?.error || data?.warning);

  return (
    <fieldset className="mb-6 grid gap-4 border-b border-border pb-6" disabled={busy}>
      <legend className="mb-3 font-medium">Featured public repositories</legend>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="primary-button disabled:opacity-50" onClick={() => refresh.mutate()}>
          Refresh GitHub data
        </button>
        {data?.updatedAt && <small>
          @{data.login} · Last updated <time dateTime={data.updatedAt}>{new Date(data.updatedAt).toLocaleString()}</time>
        </small>}
      </div>
      <p role="status" className="text-sm">{busy ? "Checking GitHub…" : message}</p>
      {data?.names && <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {data.names.map(name => {
          const checked = selected.some(s => s.toLowerCase() === name.toLowerCase());
          return (
            <label key={name} className="flex min-h-10 items-center gap-2 text-sm break-all">
              <input type="checkbox" checked={checked} disabled={!checked && selected.length >= 80}
                onChange={() => change(checked
                  ? selected.filter(s => s.toLowerCase() !== name.toLowerCase())
                  : [...selected, name])} />
              {name}
            </label>
          );
        })}
      </div>}
    </fieldset>
  );
}
