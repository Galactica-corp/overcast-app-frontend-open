import type { PropsWithChildren } from "react";

import { cn } from "shared/utils/cn";

import { Footer } from "./footer";
import { Header } from "./header/header";

type Props = {
  className?: string;
};

export const Layout = (props: PropsWithChildren<Props>) => {
  const { children, className } = props;
  return (
    <div className={cn("container mx-auto flex flex-col", className)}>
      <Header />
      {children}
      <Footer />
    </div>
  );
};
