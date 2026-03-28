import type { PropsWithChildren } from "react";

import { AztecWalletProvider } from "shared/aztec/aztec-wallet";

import { config } from "./config";

export const Provider = (props: PropsWithChildren) => {
  return (
    <AztecWalletProvider config={config}>{props.children}</AztecWalletProvider>
  );
};
