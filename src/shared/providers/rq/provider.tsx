import type { PropsWithChildren } from "react";

import { captureAppException } from "shared/sentry";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

const getTelemetryKeyRoot = (key: unknown): string | undefined => {
  if (Array.isArray(key)) {
    return typeof key[0] === "string" ? key[0] : undefined;
  }

  return typeof key === "string" ? key : undefined;
};

const client = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      captureAppException(error, {
        extra: {
          mutationKeyRoot: getTelemetryKeyRoot(mutation.options.mutationKey),
        },
        tags: {
          area: "react_query",
          operation: "mutation",
        },
      });
    },
  }),
  queryCache: new QueryCache({
    onError: (error, query) => {
      captureAppException(error, {
        extra: {
          queryHash: query.queryHash,
          queryKeyRoot: getTelemetryKeyRoot(query.queryKey),
        },
        tags: {
          area: "react_query",
          operation: "query",
        },
      });
    },
  }),
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

export const Provider = (props: PropsWithChildren) => {
  return (
    <QueryClientProvider client={client}>{props.children}</QueryClientProvider>
  );
};
