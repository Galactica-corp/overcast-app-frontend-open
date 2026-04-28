import type { ReactNode } from "react";

import ChevronRight from "shared/assets/svgs/chevron-right.svg?react";
import { Spinner } from "shared/ui/spinner";
import { cn } from "shared/utils/cn";

interface ConnectionCardProps {
  name: string;
  isLoading: boolean;
  description: string;
  loadingDescription?: string;
  icon: ReactNode;
  onClick?: () => void;
  className?: string;
}

export const ConnectionCard = ({
  name,
  description,
  loadingDescription,
  icon,
  onClick,
  className,
  isLoading,
}: ConnectionCardProps) => {
  const shownDescription =
    isLoading && loadingDescription ? loadingDescription : description;
  return (
    <div
      onClick={onClick}
      className={cn(
        "group cursor-pointer",
        "flex items-center gap-4 rounded-2xl px-3.5 py-4",
        "bg-[#e7dfe1]",
        "dark:bg-base-white/3",
        onClick && "cursor-pointer",
        className
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "text-base-black flex size-12 shrink-0 items-center justify-center rounded-[28px] dark:text-gray-300",
          "bg-base-black/5",
          "dark:bg-base-white/5"
        )}
      >
        {icon}
      </div>

      {/* Text */}
      <div className="flex min-w-0 flex-1 flex-col gap-1 select-none">
        <span className="font-inter text-base-black text-sm font-semibold dark:text-[#e7dfe1]">
          {name}
        </span>
        <span
          className={cn(
            "font-inter truncate text-xs font-light",
            isLoading && loadingDescription
              ? "text-brand-orange dark:text-brand-orange"
              : "text-base-black/50 dark:text-gray-400"
          )}
        >
          {shownDescription}
        </span>
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <button
          className={cn(
            "flex size-10 shrink-0 items-center justify-center text-gray-400 group-hover:text-gray-600",
            "transition-colors"
          )}
        >
          <ChevronRight />
        </button>
      )}
      {/* Chevron button */}
    </div>
  );
};
