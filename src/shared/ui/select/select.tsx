import type { ReactNode } from "react";

import { Select as RadixSelect } from "radix-ui";

import { cn } from "../../utils/cn";

export interface SelectOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  triggerIcon?: ReactNode;
  className?: string;
  disabled?: boolean;
}

export const Select = ({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  triggerIcon,
  className,
  disabled,
}: SelectProps) => {
  return (
    <RadixSelect.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <RadixSelect.Trigger
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5",
          "bg-base-white/3 rounded-[30px] px-2.5 py-1",
          "font-inter text-base text-[#E7DFE1]",
          "transition-colors outline-none",
          "hover:bg-base-white/6",
          "disabled:pointer-events-none disabled:opacity-50",
          className
        )}
      >
        {triggerIcon && (
          <span className="flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-full">
            {triggerIcon}
          </span>
        )}
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon asChild>
          <span className="flex items-center text-gray-500 transition-transform duration-150 in-data-[state=open]:rotate-180">
            <svg
              width="10"
              height="5"
              viewBox="0 0 10 5"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M0 0L5 5L10 0"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </RadixSelect.Icon>
      </RadixSelect.Trigger>

      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          className={cn(
            "z-50 min-w-(--radix-select-trigger-width)",
            "bg-base-black rounded-lg border border-gray-600 shadow-lg",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          )}
        >
          <RadixSelect.Viewport className="p-1">
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                className={cn(
                  "flex h-9 cursor-pointer items-center gap-2 rounded px-3 select-none",
                  "font-inter text-sm text-gray-300 outline-none",
                  "data-highlighted:bg-white/5",
                  "data-[state=checked]:text-brand-orange",
                  "data-disabled:pointer-events-none data-disabled:opacity-50"
                )}
              >
                {option.icon && (
                  <span className="flex size-4 shrink-0 items-center justify-center">
                    {option.icon}
                  </span>
                )}
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
};
