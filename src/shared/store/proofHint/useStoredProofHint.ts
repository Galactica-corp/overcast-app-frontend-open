import { useCallback } from "react";

import { hasAppManagedPXE, useAztecWallet } from "shared/aztec/aztec-wallet";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  clearProofHint,
  readProofHint,
  writeProofHint,
  type StoredProofHint,
} from "./storage";
import { verifyStoredProofHint, type ProofHintStatus } from "./verify";

interface ProofHintQueryData {
  proof: StoredProofHint | null;
  status: ProofHintStatus;
}

interface UseStoredProofHintReturn {
  proof: StoredProofHint | null;
  status: ProofHintStatus | "idle";
  save: (record: StoredProofHint) => void;
  clear: () => void;
}

const proofHintQueryKey = (
  proofName: string,
  userAddress: string | null,
  networkName: string | null
) => ["proofHint", proofName, networkName, userAddress] as const;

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

  const userAddress = account?.getAddress().toString() ?? null;
  const networkName = currentConfig?.name ?? null;

  const queryKey = proofHintQueryKey(proofName, userAddress, networkName);

  const query = useQuery<ProofHintQueryData>({
    queryKey,
    enabled: Boolean(userAddress && networkName),
    queryFn: async () => {
      if (!userAddress || !networkName) {
        return { proof: null, status: "missing" as const };
      }

      const stored = readProofHint(proofName, userAddress, networkName);
      if (!stored) return { proof: null, status: "missing" as const };

      const pxe =
        isConnected && isPXEInitialized && hasAppManagedPXE(connector)
          ? connector.getPXE()
          : null;

      if (!pxe) return { proof: stored, status: "pending" as const };

      const status = await verifyStoredProofHint(pxe, stored);
      if (status === "failed") {
        clearProofHint(proofName, userAddress, networkName);
        return { proof: null, status };
      }
      return { proof: stored, status };
    },
  });

  const save = useCallback(
    (record: StoredProofHint) => {
      if (!userAddress || !networkName) return;
      writeProofHint(proofName, userAddress, networkName, record);
      queryClient.setQueryData<ProofHintQueryData>(queryKey, {
        proof: record,
        status: "pending",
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
