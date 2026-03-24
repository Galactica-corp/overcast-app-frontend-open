import { ThemeSwitcher } from "shared/providers/theme";

export const Footer = () => {
  return (
    <footer className="">
      <div className="mx-auto flex max-w-7xl items-center justify-between py-[21.5px]">
        <p className="text-sm text-gray-600 opacity-30 dark:opacity-100">
          © Overcast 2026
        </p>
        <ThemeSwitcher />
        <a
          className="text-sm text-gray-600 underline opacity-30 dark:opacity-100"
          href="#"
        >
          Read Architecture Paper
        </a>
      </div>
    </footer>
  );
};
