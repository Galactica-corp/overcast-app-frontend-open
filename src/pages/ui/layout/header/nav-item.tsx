import type { ReactNode } from "react";
import { NavLink } from "react-router";

import { cn } from "shared/utils/cn";

type Props = {
  icon: ReactNode;
  label: string;
  to: string;
};

export const NavItem = ({ icon, label, to }: Props) => (
  <NavLink to={to} className="flex items-center py-0.5">
    {({ isActive }) => (
      <div
        className={cn(
          "hover:bg-brand-orange/3 flex items-center gap-2 rounded-[26px] px-3 py-2 outline-hidden transition-colors",
          isActive ? "bg-brand-orange/5" : "bg-transparent"
        )}
      >
        <div
          className={cn(
            "size-5 shrink-0 text-gray-500",
            isActive && "text-brand-orange"
          )}
        >
          {icon}
        </div>
        <span
          className={cn(
            "text-base leading-6 whitespace-nowrap",
            isActive
              ? "text-base-black dark:text-[#e9eaeb]"
              : "text-base-black dark:text-gray-300"
          )}
        >
          {label}
        </span>
      </div>
    )}
  </NavLink>
);
