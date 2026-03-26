import { useState, type ReactNode } from "react";

import { Select } from "shared/ui/select";
import { cn } from "shared/utils/cn";
import { truncateAddress } from "shared/utils/truncate-address";

import avatarSrc from "shared/assets/avatar.png";
import devnetSrc from "shared/assets/dev.png";

const address = "0xdac17f958d2ee523a2206206994597c13d831ec7";

const renderIcon = (src: string, alt: string): ReactNode => {
  return <img className="size-4 shrink-0" src={src} alt={alt} />;
};

const NETWORK_OPTIONS = [
  { value: "devnet", label: "Devnet", icon: renderIcon(devnetSrc, "devnet") },
  {
    value: "testnet",
    label: "Testnet",
    icon: renderIcon(devnetSrc, "testnet"),
  },
  {
    value: "mainnet",
    label: "Mainnet",
    icon: renderIcon(devnetSrc, "mainnet"),
  },
];

type Props = {
  className?: string;
};

export const Controls = (props: Props) => {
  const { className } = props;
  const [network, setNetwork] = useState(NETWORK_OPTIONS[0].value);
  const selectedOption = NETWORK_OPTIONS.find((opt) => opt.value === network);

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Select
        options={NETWORK_OPTIONS}
        value={network}
        onValueChange={setNetwork}
        triggerIcon={selectedOption?.icon}
      />
      <span className="text-base-black/50 dark:text-gray-300/50">
        {truncateAddress(address)}
      </span>

      <img className="size-8" alt="avatar" src={avatarSrc} />
    </div>
  );
};
