import { useContext } from "react";

import { WalletContext, type WalletContextValue } from "./context";

export const useWallet = (): WalletContextValue => {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
};
