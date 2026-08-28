import { useEffect, useMemo, type PropsWithChildren } from "react";

import { ThemeContext, type ThemeType } from "./theme";

// The light theme is disabled for now — the app is shipped dark-only, so the
// theme is locked instead of being read from local storage or the OS setting.
const FORCED_THEME: ThemeType = "dark";

export const Provider = ({ children }: PropsWithChildren) => {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const value = useMemo(() => {
    return { theme: FORCED_THEME };
  }, []);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
