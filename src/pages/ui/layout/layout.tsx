import type { PropsWithChildren } from "react";
import { Outlet } from "react-router";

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
      className="flex min-h-dvh grow flex-col bg-cover bg-center bg-no-repeat"
    >
      <div
        className={cn(
          "container mx-auto flex max-w-7xl grow flex-col",
          className
        )}
      >
        <Header />
        {children ?? <Outlet />}
        <Footer className="mt-auto" />
      </div>
    </div>
  );
};
