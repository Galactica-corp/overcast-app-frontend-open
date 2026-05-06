import type { PropsWithChildren } from "react";

import { captureAppException } from "shared/sentry";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

const client = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      captureAppException(error, {
        extra: {
          mutationKey: mutation.options.mutationKey,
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
          queryKey: query.queryKey,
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
