import { createContext } from "react";

import type { CaipAccount, DappSession } from "@azguardwallet/types";

export type WalletStatus = "disconnected" | "connecting" | "connected";

export interface WalletState {
  status: WalletStatus;
  account: CaipAccount | null;
  session: DappSession | null;
}

export interface WalletContextValue extends WalletState {
  isInstalled: boolean;
  connectAztec: () => Promise<void>;
  disconnect: () => Promise<void>;
}

export const WalletContext = createContext<WalletContextValue | null>(null);
