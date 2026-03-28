import type { PropsWithChildren } from "react";
import { Outlet } from "react-router";

import { useAztecWallet } from "shared/aztec/aztec-wallet";

import { ConnectWallet } from "./connect-wallet";

export const WalletGuard = (props: PropsWithChildren) => {
  const { isConnected } = useAztecWallet();
  if (!isConnected) return <ConnectWallet />;
  return props.children ?? <Outlet />;
};
