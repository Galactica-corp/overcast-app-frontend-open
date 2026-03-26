import { ThemeSwitcher } from "shared/providers/theme";
import { cn } from "shared/utils/cn";

type Props = {
  withLink?: boolean;
  className?: string;
};

export const Footer = (props: Props) => {
  const { className, withLink = true } = props;
  return (
    <footer
      className={cn("flex items-center justify-between py-[21.5px]", className)}
    >
      <p className="text-sm text-gray-600 opacity-30 select-none dark:opacity-100">
        © Overcast 2026
      </p>
      <ThemeSwitcher />
      {withLink && (
        <a
          className="text-sm text-gray-600 opacity-30 transition-colors hover:brightness-125 dark:opacity-100"
          href="#"
        >
          Read Architecture Paper
        </a>
      )}
    </footer>
  );
};
