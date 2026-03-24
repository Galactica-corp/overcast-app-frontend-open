import Bank from "shared/assets/svgs/bank.svg?react";
import CheckVerified from "shared/assets/svgs/check-verified.svg?react";
import FileShield from "shared/assets/svgs/file-shield.svg?react";

import { NavItem } from "./nav-item";

const items = [
  {
    icon: <Bank className="text-current" />,
    label: "Guardians",
    to: "/guardians",
  },
  {
    icon: <CheckVerified className="text-current" />,
    label: "My Certificates",
    to: "/certificates",
  },
  {
    icon: <FileShield className="text-current" />,
    label: "Demo Proofs",
    to: "/proofs",
  },
];

export const Nav = () => (
  <nav className="flex items-center gap-1">
    {items.map((item) => (
      <NavItem key={item.to} {...item} />
    ))}
  </nav>
);
