import { createContext, use } from "react";

import { invariant } from "shared/utils/invariant";

export type ThemeType = "dark" | "light" | "auto";

export const ThemeContext = createContext<
  | {
      theme: ThemeType;
    }
  | undefined
>(undefined);

export const useTheme = () => {
  const ctx = use(ThemeContext);
  invariant(ctx);

  return ctx;
};
