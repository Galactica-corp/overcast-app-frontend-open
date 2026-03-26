import Logo from "shared/assets/svgs/logo.svg?react";

import { Controls } from "./controls";
import { Nav } from "./nav";

export const Header = () => {
  return (
    <div className="flex items-center gap-5 py-5">
      <Logo className="text-base-black dark:text-[#E7DFE1]" />
      <Nav />
      <Controls className="ml-auto" />
    </div>
  );
};
