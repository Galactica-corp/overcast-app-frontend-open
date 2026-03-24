import MoonStar from "shared/assets/svgs/moon-star.svg?react";
import Sun from "shared/assets/svgs/sun.svg?react";
import { cn } from "shared/utils/cn";

import { useTheme } from "./theme";

type Props = {
  className?: string;
};

export const ThemeSwitcher = (props: Props) => {
  const { className } = props;
  const { theme, setTheme } = useTheme();
  return (
    <button
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center opacity-25 outline-hidden transition-colors hover:opacity-100",
        theme === "light" && "text-gray-400",
        theme === "dark" && "text-brand-orange",
        className
      )}
      onClick={() => {
        setTheme(theme === "light" ? "dark" : "light");
      }}
    >
      {theme === "light" ? <MoonStar /> : <Sun />}
    </button>
  );
};
