import { useState, type ReactNode } from "react";

import type { AztecNetwork } from "shared/aztec/aztec-wallet/config/networks";

import { useAztecWallet } from "shared/aztec/aztec-wallet";
import { Button } from "shared/ui/button";
import { Select, type SelectOption } from "shared/ui/select";
import { cn } from "shared/utils/cn";
import { truncateAddress } from "shared/utils/truncate-address";

import avatarSrc from "shared/assets/avatar.png";
import devnetSrc from "shared/assets/dev.png";

const address = "0xdac17f958d2ee523a2206206994597c13d831ec7";

const renderIcon = (src: string, alt: string): ReactNode => {
  return <img className="size-4 shrink-0" src={src} alt={alt} />;
};

type Props = {
  className?: string;
};

export const Controls = (props: Props) => {
  const { className } = props;
  const { disconnect, config, currentConfig, networkName, switchNetwork } =
    useAztecWallet();
  console.log("NETWORK: ", networkName);
  const networkOptions = config.networks.map((network) => {
    const option: SelectOption = {
      label: network.displayName ?? network.name,
      value: network.name,
      icon: renderIcon(devnetSrc, network.name),
    };
    return option;
  });

  const [isHovered, setIsHovered] = useState(false);

  const handleDisconnect = async () => {
    disconnect();
  };

  const handleSwitchNetwork = (network: string) => {
    switchNetwork(network as AztecNetwork);
  };

  return (
    <div className={cn("flex items-center", className)}>
      <Select
        options={networkOptions}
        value={networkName}
        onValueChange={handleSwitchNetwork}
        triggerIcon={renderIcon(devnetSrc, currentConfig.name)}
      />
      <Button
        variant="ghost"
        className={"gap-3 text-base font-normal"}
        onClick={handleDisconnect}
        onMouseEnter={() => {
          setIsHovered(true);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
        }}
      >
        <span
          className={cn(
            "text-base-black/50 dark:text-gray-300/50",
            isHovered && "text-brand-orange"
          )}
        >
          {isHovered ? "Diconnect" : truncateAddress(address)}
        </span>

        <img className="size-8" alt="avatar" src={avatarSrc} />
      </Button>
    </div>
  );
};
