import type { PropsWithChildren } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const client = new QueryClient({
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
