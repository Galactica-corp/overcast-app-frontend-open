// import "@azguardwallet/types";

import { type ReactNode, useCallback, useRef, useState } from "react";

import type { AzguardRpcClient } from "@azguardwallet/types";

import { toast } from "sonner";

import { WalletContext, type WalletState } from "./context";
import {
  createEmbeddedAccount,
  hasSavedAccount,
  loadEmbeddedAccount,
} from "./embedded/service";

const NODE_URL = import.meta.env.VITE_AZTEC_NODE_URL ?? "http://localhost:8080";

const INITIAL_STATE: WalletState = {
  walletType: null,
  status: "disconnected",
  address: null,
  session: null,
  account: null,
};

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<WalletState>(INITIAL_STATE);
  const azguardClientRef = useRef<AzguardRpcClient | null>(null);

  // ──────────────────────────────────────────────
  // Azguard wallet
  // ──────────────────────────────────────────────

  const connectAztec = useCallback(async () => {
    if (!window.azguard) {
      toast.error(
        "Azguard wallet is not installed. Please install the extension."
      );
      return;
    }

    setState((prev) => ({ ...prev, status: "connecting" }));

    try {
      const client = window.azguard.createClient();
      azguardClientRef.current = client;

      const session = await client.request("connect", {
        dappMetadata: {
          name: "Overcast",
          description: "Privacy-first compliance verification on Aztec",
          url: window.location.origin,
        },
        requiredPermissions: [
          {
            methods: [
              "send_transaction",
              "simulate_views",
              "simulate_transaction",
            ],
          },
        ],
      });

      const account = session.accounts[0] ?? null;
      const address = account;

      setState({
        walletType: "azguard",
        status: "connected",
        address,
        account,
        session,
      });

      client.on("session_closed", (_session) => {
        setState(INITIAL_STATE);
        azguardClientRef.current = null;
      });
    } catch (error) {
      setState((prev) => ({ ...prev, status: "disconnected" }));
      toast.error(
        error instanceof Error ? error.message : "Failed to connect to Azguard"
      );
    }
  }, []);

  // ──────────────────────────────────────────────
  // Embedded wallet
  // ──────────────────────────────────────────────

  const connectEmbedded = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      status: "connecting",
      walletType: "embedded",
    }));

    try {
      let address: string;

      if (hasSavedAccount()) {
        address = await loadEmbeddedAccount(NODE_URL);
      } else {
        setState((prev) => ({ ...prev, status: "deploying" }));
        address = await createEmbeddedAccount(NODE_URL);
      }

      setState({
        walletType: "embedded",
        status: "connected",
        address,
        session: null,
        account: null,
      });
    } catch (error) {
      setState(INITIAL_STATE);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to connect embedded wallet"
      );
    }
  }, []);

  // ──────────────────────────────────────────────
  // Disconnect
  // ──────────────────────────────────────────────

  const disconnect = useCallback(async () => {
    const { session, walletType } = state;

    if (walletType === "azguard" && azguardClientRef.current && session) {
      try {
        await azguardClientRef.current.request("close_session", session.id);
      } catch {
        // Ignore cleanup errors
      }
      azguardClientRef.current = null;
    }

    setState(INITIAL_STATE);
  }, [state]);

  const isAzguardInstalled = typeof window !== "undefined" && !!window.azguard;

  return (
    <WalletContext.Provider
      value={{
        ...state,
        isAzguardInstalled,
        connectAztec,
        connectEmbedded,
        disconnect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
