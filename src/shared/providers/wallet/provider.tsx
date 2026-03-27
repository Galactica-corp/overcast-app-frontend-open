import { type ReactNode, useCallback, useRef, useState } from "react";

import type { AzguardRpcClient } from "@azguardwallet/types";

import { toast } from "sonner";

import { WalletContext, type WalletState } from "./context";

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<WalletState>({
    status: "disconnected",
    account: null,
    session: null,
  });

  const clientRef = useRef<AzguardRpcClient | null>(null);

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
      clientRef.current = client;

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

      setState({ status: "connected", account, session });

      client.on("session_closed", (_session) => {
        setState({ status: "disconnected", account: null, session: null });
        clientRef.current = null;
      });
    } catch (error) {
      setState((prev) => ({ ...prev, status: "disconnected" }));
      const message =
        error instanceof Error ? error.message : "Failed to connect to Azguard";
      toast.error(message);
    }
  }, []);

  const disconnect = useCallback(async () => {
    const { session } = state;
    if (clientRef.current && session) {
      try {
        await clientRef.current.request("close_session", session.id);
      } catch {
        // Ignore cleanup errors
      }
    }
    setState({ status: "disconnected", account: null, session: null });
    clientRef.current = null;
  }, [state]);

  const isInstalled = typeof window !== "undefined" && !!window.azguard;

  return (
    <WalletContext.Provider
      value={{ ...state, isInstalled, connectAztec, disconnect }}
    >
      {children}
    </WalletContext.Provider>
  );
};
