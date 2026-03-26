import type { PropsWithChildren } from "react";

import { useTheme } from "shared/providers/theme";
import { cn } from "shared/utils/cn";

import { Footer } from "./footer";
import { Header } from "./header/header";

type Props = {
  className?: string;
};

export const Layout = (props: PropsWithChildren<Props>) => {
  const { children, className } = props;
  const { theme } = useTheme();

  return (
    <div
      style={
        theme === "dark"
          ? {
              backgroundImage: `url("/dark-bg.jpg")`,
            }
          : undefined
      }
      className={cn(
        "container mx-auto flex min-h-dvh flex-col bg-cover bg-center bg-no-repeat",
        className
      )}
    >
      <Header />
      {children}
      <Footer className="mt-auto" />
    </div>
  );
};
