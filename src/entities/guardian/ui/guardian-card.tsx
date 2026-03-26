import type { ReactNode } from "react";

import { Button } from "shared/ui/button";
import { cn } from "shared/utils/cn";

interface GuardianCardProps {
  name: string;
  url: string;
  logo: ReactNode;
  totalIssued: number;
  onGetCertificate?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  className?: string;
}

export const GuardianCard = ({
  name,
  url,
  logo,
  totalIssued,
  onGetCertificate,
  onMouseEnter,
  onMouseLeave,
  className,
}: GuardianCardProps) => {
  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        "flex cursor-pointer flex-col rounded-xl",
        "bg-[#e7dfe1] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]",
        "dark:bg-[#1c1b1b] dark:shadow-none",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-5">
        <div
          className={cn(
            "flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px]",
            "border-base-black/24 border mix-blend-darken",
            "dark:border-gray-600/30 dark:bg-gray-600/20 dark:mix-blend-normal"
          )}
        >
          {logo}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-inter text-base-black text-base font-semibold dark:text-[#e7dfe1]">
            {name}
          </span>
          <span className="font-inter text-base-black/50 text-xs font-medium dark:text-[#e7dfe1]/50">
            {url}
          </span>
        </div>
      </div>

      {/* Action */}
      <div className="flex items-center justify-between border-[#272626] px-5 py-4 dark:border-t">
        <div className="flex flex-col gap-0.5">
          <span className="font-inter text-base-black/50 text-xs font-medium dark:text-[#e7dfe1]/50">
            Total issued
          </span>
          <span className="font-inter text-base-black text-base font-semibold dark:text-[#e7dfe1]">
            {totalIssued.toLocaleString()}
          </span>
        </div>

        <Button size="md" className="px-6.75" onClick={onGetCertificate}>
          Get Certificate
        </Button>
      </div>
    </div>
  );
};
