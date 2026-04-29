import type { PXE } from "@aztec/pxe/server";

import { TxHash } from "@aztec/stdlib/tx/tx-hash";

import type { StoredProofHint } from "./storage";

export type ProofHintStatus = "verified" | "pending" | "missing" | "failed";

type ReceiptLike = {
  status?: string;
  executionResult?: string;
};

type PxeWithReceipt = {
  getTxReceipt?: (hash: TxHash) => Promise<ReceiptLike | null | undefined>;
};

export const verifyStoredProofHint = async (
  pxe: PXE,
  stored: StoredProofHint
): Promise<ProofHintStatus> => {
  const getReceipt = (pxe as unknown as PxeWithReceipt).getTxReceipt;
  if (typeof getReceipt !== "function") return "pending";

  try {
    const receipt = await getReceipt.call(
      pxe,
      TxHash.fromString(stored.txHash)
    );
    if (!receipt) return "pending";

    if (receipt.executionResult && receipt.executionResult !== "success") {
      return "failed";
    }

    switch (receipt.status) {
      case "finalized":
      case "proven":
      case "checkpointed":
      case "proposed":
        return "verified";
      case "pending":
        return "pending";
      case "dropped":
        return "failed";
      default:
        return "pending";
    }
  } catch {
    return "pending";
  }
};
