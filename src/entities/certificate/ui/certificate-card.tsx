import type { ReactNode } from "react";

import { useTheme } from "shared/providers/theme";
import { cn } from "shared/utils/cn";

import bgDarkSrc from "../bg-dark.jpg";
import bgLightSrc from "../bg-light.jpg";

interface CertificateCardProps {
  type: string;
  name: string;
  logo: ReactNode;
  className?: string;
}

const contentTypeToDisplayName = (contentType: string) => {
  if (contentType === "1") return "zkKYC Certificate";
  return "";
};

export const CertificateCard = ({
  type,
  logo,
  name,
  className,
}: CertificateCardProps) => {
  const { theme } = useTheme();
  return (
    <div
      style={{
        backgroundImage: `url(${theme === "light" ? bgLightSrc : bgDarkSrc})`,
      }}
      className={cn(
        "bg-cover bg-no-repeat",
        "overflow-hidden",
        "relative flex h-42.5 w-97.5 flex-col justify-between overflow-hidden rounded-xl p-4",
        "bg-[#e7dfe1] shadow-[0px_20px_24px_-4px_rgba(16,24,40,0.08),0px_8px_8px_-4px_rgba(16,24,40,0.03)]",
        "dark:bg-base-black dark:border dark:border-gray-600/30 dark:shadow-none",
        className
      )}
    >
      {/* Issuer logo */}
      <div
        className={cn(
          "flex h-12.5 w-12.5 shrink-0 items-center justify-center overflow-hidden rounded-[10px] p-0.5",
          "border-base-black/24 border mix-blend-darken",
          "dark:border-gray-600/30 dark:bg-gray-600/20 dark:mix-blend-normal"
        )}
      >
        {logo}
      </div>

      {/* Certificate info */}
      <div className="flex flex-col items-end">
        <span className="font-inter text-base-black/50 text-xs font-medium dark:text-gray-400">
          {contentTypeToDisplayName(type)}
        </span>
        <span className="font-red-hat-display text-base-black dark:text-base-white w-60 truncate text-[36px] leading-11.25 font-semibold tracking-[-0.72px]">
          {name}
        </span>
      </div>

      {/* Left accent bar */}
      <div className="bg-brand-orange absolute bottom-[26.5px] left-0 h-10.25 w-0.5" />
    </div>
  );
};
