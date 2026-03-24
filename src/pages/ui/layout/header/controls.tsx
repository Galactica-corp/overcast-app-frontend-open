import { Button } from "shared/ui/button";
import { cn } from "shared/utils/cn";
import { truncateAddress } from "shared/utils/truncate-address";

import avatarSrc from "shared/assets/avatar.png";

const address = "0xdac17f958d2ee523a2206206994597c13d831ec7";

type Props = {
  className?: string;
};

export const Controls = (props: Props) => {
  const { className } = props;
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Button>Devnet</Button>
      <span className="text-base-black/50 dark:text-gray-300/50">
        {truncateAddress(address)}
      </span>

      <img className="size-8" alt="avatar" src={avatarSrc} />
    </div>
  );
};
