import type { ComponentPropsWithRef, ElementType } from "react";

import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

import { cn } from "../../utils/cn";

const buttonVariants = cva(
    [
        "inline-flex cursor-pointer items-center justify-center",
        "font-inter text-sm font-semibold leading-5",
        "rounded-md transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",
    ],
    {
        variants: {
            variant: {
                primary: [
                    "border border-brand-orange bg-brand-orange/12 dark:text-base-white text-base-black",
                    "hover:brightness-125",
                    "focus-visible:ring-brand-orange",
                ],
                secondary: [
                    "border border-gray-600 bg-transparent text-base-white",
                    "hover:border-gray-400",
                    "focus-visible:ring-gray-400",
                ],
                ghost: [
                    "border-transparent bg-transparent text-gray-300",
                    "hover:text-base-white",
                    "focus-visible:ring-gray-400",
                ],
            },
            size: {
                sm: "h-8 px-3 text-xs",
                md: "h-9 px-4",
                lg: "h-11 px-6 text-base",
            },
        },
        defaultVariants: {
            variant: "primary",
            size: "md",
        },
    }
);

type ButtonProps<C extends ElementType = "button"> = VariantProps<
    typeof buttonVariants
> & {
    as?: C;
    className?: string;
} & Omit<ComponentPropsWithRef<C>, "as" | "className">;

export const Button = <C extends ElementType = "button">({
    as,
    variant,
    size,
    className,
    ...rest
}: ButtonProps<C>) => {
    const Component = as ?? "button";

    return (
        <Component
            className={cn(buttonVariants({ variant, size }), className)}
            {...rest}
        />
    );
};

export { buttonVariants };
