import { createContext } from "react";

import type { CaipAccount, DappSession } from "@azguardwallet/types";

export type WalletType = "azguard" | "embedded" | null;

export type WalletStatus = "disconnected" | "connecting" | "deploying" | "connected";

export interface WalletState {
  walletType: WalletType;
  status: WalletStatus;
  /** Unified address: CAIP-10 for Azguard, hex AztecAddress for embedded */
  address: string | null;
  /** Azguard-specific session */
  session: DappSession | null;
  /** Azguard-specific CAIP-10 account */
  account: CaipAccount | null;
}

export interface WalletContextValue extends WalletState {
  isAzguardInstalled: boolean;
  connectAztec: () => Promise<void>;
  connectEmbedded: () => Promise<void>;
  disconnect: () => Promise<void>;
}

export const WalletContext = createContext<WalletContextValue | null>(null);
