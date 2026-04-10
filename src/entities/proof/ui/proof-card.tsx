import type { ReactNode } from "react";

import { Button } from "shared/ui/button";
import { Spinner } from "shared/ui/spinner";
import { cn } from "shared/utils/cn";

interface ProofCardProps {
  title: string;
  subtitle: string;
  avatar: ReactNode;
  onGenerate?: () => void;
  className?: string;
  isLoading?: boolean;
}

export const ProofCard = ({
  title,
  subtitle,
  avatar,
  onGenerate,
  className,
  isLoading,
}: ProofCardProps) => {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl p-5",
        "bg-[#e7dfe1] shadow-[0px_20px_24px_-4px_rgba(16,24,40,0.08),0px_8px_8px_-4px_rgba(16,24,40,0.03)]",
        "border-brand-orange border-l dark:bg-[#1c1b1b] dark:shadow-none",
        className
      )}
    >
      {/* Avatar */}
      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px]">
        {avatar}
      </div>

      {/* Text */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-inter text-base-black text-base font-semibold dark:text-[#e7dfe1]">
          {title}
        </span>
        <span className="font-inter text-base-black/50 text-xs font-medium dark:text-[#e7dfe1]/50">
          {subtitle}
        </span>
      </div>

      {/* Action */}
      {isLoading ? (
        <Spinner />
      ) : (
        <Button size="md" onClick={onGenerate}>
          Generate
        </Button>
      )}
    </div>
  );
};
