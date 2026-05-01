import { useCallback } from "react";

import type { CaipAccount } from "@azguardwallet/types";
import type { GetTxReceiptOp } from "shared/aztec/aztec-wallet/types/browserWallet";

import {
  hasAppManagedPXE,
  isBrowserWalletConnector,
  useAztecWallet,
} from "shared/aztec/aztec-wallet";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  clearProofHint,
  readProofHint,
  writeProofHint,
  type StoredProofHint,
} from "./storage";
import {
  verifyStoredProofHint,
  verifyStoredProofHintOnAztecNode,
  type ProofHintStatus,
} from "./verify";

interface ProofHintQueryData {
  proof: StoredProofHint | null;
  status: ProofHintStatus;
}

interface UseStoredProofHintReturn {
  proof: StoredProofHint | null;
  status: ProofHintStatus | "idle";
  save: (record: StoredProofHint, initialStatus?: ProofHintStatus) => void;
  clear: () => void;
}

const proofHintQueryKey = (
  proofName: string,
  userAddress: string | null,
  networkName: string | null
) => ["proofHint", proofName, networkName, userAddress] as const;

const getChainFromUnknownCaipAccount = (caipAccount: CaipAccount): string | null => {
  if (!caipAccount) return null;
  if (typeof caipAccount === "string") {
    const [namespace, chainId] = caipAccount.split(":");
    return namespace && chainId ? `${namespace}:${chainId}` : null;
  }

  // Best-effort support for object-shaped CAIP accounts.
  const maybeChain = (caipAccount as unknown as { chain?: unknown }).chain;
  if (typeof maybeChain === "string" && maybeChain.length) return maybeChain;

  const maybeNamespace = (caipAccount as unknown as { namespace?: unknown })
    .namespace;
  const maybeChainId = (caipAccount as unknown as { chainId?: unknown }).chainId;
  if (typeof maybeNamespace === "string" && typeof maybeChainId === "string") {
    return `${maybeNamespace}:${maybeChainId}`;
  }

  const maybeToString = (caipAccount as unknown as { toString?: unknown })
    .toString;
  if (typeof maybeToString === "function") {
    const asString = (maybeToString as () => string).call(caipAccount);
    if (asString && asString !== "[object Object]") {
      const [namespace, chainId] = asString.split(":");
      return namespace && chainId ? `${namespace}:${chainId}` : null;
    }
  }

  return null;
};

const isDebugEnabled = (): boolean => {
  try {
    return localStorage.getItem("debug:proofHint") === "1";
  } catch {
    return false;
  }
};

const verifyViaBrowserWallet = async (
  params: {
    connector: ReturnType<typeof useAztecWallet>["connector"];
    txHash: string;
  } & { networkName: string | null }
): Promise<ProofHintStatus> => {
  const { connector, txHash } = params;
  if (!isBrowserWalletConnector(connector)) return "pending";
  const caipAccount = connector.getCaipAccount();
  if (!caipAccount) return "pending";

  const chain = getChainFromUnknownCaipAccount(caipAccount);
  if (!chain) return "pending";
  const op: GetTxReceiptOp = { kind: "aztec_getTxReceipt", chain, txHash };

  try {
    if (isDebugEnabled()) {
      console.log("[proofHint] browser wallet receipt op", op);
    }
    const result = await connector.executeOperation(op);
    if (isDebugEnabled()) {
      console.log("[proofHint] browser wallet receipt result", result);
    }
    if (result.status !== "ok" || !result.result) return "pending";

    const receipt = result.result as { status?: string; executionResult?: string };
    const execution = receipt.executionResult?.toLowerCase();
    if (execution && execution !== "success") return "failed";

    const normalized = receipt.status?.toLowerCase();
    switch (normalized) {
      case "finalized":
      case "proven":
      case "checkpointed":
      case "proposed":
      case "mined":
      case "success":
      case "confirmed":
      case "settled":
      case "included":
        return "verified";
      case "dropped":
      case "failed":
      case "reverted":
        return "failed";
      case "pending":
      default:
        return "pending";
    }
  } catch {
    return "pending";
  }
};

/**
 * Read, verify (via PXE getTxReceipt), and persist a proof hint scoped to the
 * connected user + network. The hint is cleared automatically when PXE reports
 * the underlying tx as failed or missing.
 */
export const useStoredProofHint = (
  proofName: string
): UseStoredProofHintReturn => {
  const { connector, account, currentConfig, isConnected, isPXEInitialized } =
    useAztecWallet();
  const queryClient = useQueryClient();

  const userAddress =
    account?.getAddress().toString() ??
    (isBrowserWalletConnector(connector)
      ? (() => {
          const caip = connector.getCaipAccount();
          if (!caip) return null;
          if (typeof caip === "string") return caip;
          const toString = (caip as unknown as { toString?: unknown }).toString;
          if (typeof toString === "function") {
            const str = (toString as () => string).call(caip);
            return str && str !== "[object Object]" ? str : null;
          }
          return null;
        })()
      : null);
  const networkName = currentConfig?.name ?? null;

  const queryKey = proofHintQueryKey(proofName, userAddress, networkName);

  const query = useQuery<ProofHintQueryData>({
    queryKey,
    enabled: Boolean(userAddress && networkName),
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchInterval: (query) => {
      // If we have a stored tx hash but it's not verified yet, keep polling PXE
      // so the UI can transition from PENDING -> VERIFIED automatically.
      const data = query.state.data;
      if (!data?.proof?.txHash) return false;
      if (data.status === "pending") return 2500;
      return false;
    },
    refetchIntervalInBackground: true,
    queryFn: async () => {
      if (!userAddress || !networkName) {
        return { proof: null, status: "missing" as const };
      }

      const stored = readProofHint(proofName, userAddress, networkName);
      if (!stored) return { proof: null, status: "missing" as const };

      const debug = isDebugEnabled();

      const pxe =
        isConnected && isPXEInitialized && hasAppManagedPXE(connector)
          ? connector.getPXE()
          : null;

      if (!pxe) {
        // Browser-wallet connectors don't expose app-managed PXE, but they can
        // still provide tx receipts via `aztec_getTxReceipt`.
        const status = await verifyViaBrowserWallet({
          connector,
          txHash: stored.txHash,
          networkName,
        });
        if (debug) {
          console.log("[proofHint] verify via browser wallet", {
            proofName,
            txHash: stored.txHash,
            status,
          });
        }
        if (status === "failed") {
          clearProofHint(proofName, userAddress, networkName);
          return { proof: null, status };
        }
        if (status === "pending" && currentConfig?.nodeUrl) {
          const nodeStatus = await verifyStoredProofHintOnAztecNode(
            currentConfig.nodeUrl,
            stored.txHash
          );
          if (nodeStatus !== "pending") {
            if (nodeStatus === "failed") {
              clearProofHint(proofName, userAddress, networkName);
              return { proof: null, status: nodeStatus };
            }
            return { proof: stored, status: nodeStatus };
          }
        }
        return { proof: stored, status };
      }

      let status = await verifyStoredProofHint(pxe, stored);
      if (status === "failed") {
        clearProofHint(proofName, userAddress, networkName);
        return { proof: null, status };
      }
      if (status === "pending" && currentConfig?.nodeUrl) {
        const nodeStatus = await verifyStoredProofHintOnAztecNode(
          currentConfig.nodeUrl,
          stored.txHash
        );
        if (nodeStatus !== "pending") {
          if (nodeStatus === "failed") {
            clearProofHint(proofName, userAddress, networkName);
            return { proof: null, status: nodeStatus };
          }
          status = nodeStatus;
        }
      }
      return { proof: stored, status };
    },
  });

  const save = useCallback(
    (record: StoredProofHint, initialStatus: ProofHintStatus = "pending") => {
      if (!userAddress || !networkName) return;
      writeProofHint(proofName, userAddress, networkName, record);
      if (isDebugEnabled()) {
        console.log("[proofHint] saved", {
          proofName,
          networkName,
          userAddress,
          txHash: record.txHash,
          initialStatus,
        });
      }
      queryClient.setQueryData<ProofHintQueryData>(queryKey, {
        proof: record,
        status: initialStatus,
      });
      queryClient.invalidateQueries({ queryKey });
    },
    [proofName, userAddress, networkName, queryClient, queryKey]
  );

  const clear = useCallback(() => {
    if (!userAddress || !networkName) return;
    clearProofHint(proofName, userAddress, networkName);
    queryClient.setQueryData<ProofHintQueryData>(queryKey, {
      proof: null,
      status: "missing",
    });
  }, [proofName, userAddress, networkName, queryClient, queryKey]);

  return {
    proof: query.data?.proof ?? null,
    status: query.data?.status ?? "idle",
    save,
    clear,
  };
};
