import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import { useLocalStorage } from "usehooks-ts";

import { ThemeContext, type ThemeType } from "./theme";

const themeKey = "thearch-theme";

const getAutoTheme = () => {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

export const Provider = ({ children }: PropsWithChildren) => {
  const [lsTheme, set] = useLocalStorage<ThemeType>(themeKey, "auto");

  const [theme, setThemeState] = useState(() => {
    if (lsTheme === "auto") {
      return getAutoTheme();
    }

    return lsTheme;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const setTheme = useCallback(
    (theme: ThemeType) => {
      set(theme);
      if (theme === "auto") {
        setThemeState(getAutoTheme());
        return;
      }
      setThemeState(theme);
    },
    [set]
  );

  const value = useMemo(() => {
    return { theme: theme as ThemeType, setTheme };
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
