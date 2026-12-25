"use client";

import { useEffect, useState, type ReactNode } from "react";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { AdminRequestError } from "./api";

export function QueryProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [client] = useState(() => {
    function onError(error: Error) {
      if (error instanceof AdminRequestError && error.sessionExpired)
        router.replace("/login");
    }
    return new QueryClient({
      queryCache: new QueryCache({ onError }),
      mutationCache: new MutationCache({ onError }),
      defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
    });
  });
  useEffect(() => {
    if (pathname === "/login") client.removeQueries();
  }, [client, pathname]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
