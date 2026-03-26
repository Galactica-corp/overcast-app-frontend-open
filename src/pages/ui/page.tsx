import type { PropsWithChildren } from "react";

import { cn } from "shared/utils/cn";

type Props = {
  className?: string;
};

export const Page = (props: PropsWithChildren<Props>) => {
  const { className, children } = props;
  return (
    <div className={cn("flex grow flex-col justify-center", className)}>
      {children}
    </div>
  );
};

const Title = (props: PropsWithChildren<{ className?: string }>) => {
  const { className, children } = props;
  return (
    <h1
      className={cn(
        "font-red-hat-display text-base-black text-4xl leading-11.25 font-semibold tracking-[-0.72px] dark:text-[#e7dfe1]",
        className
      )}
    >
      {children}
    </h1>
  );
};

Page.Title = Title;
