import type { StoredProofHint } from "./storage";
import type { PXE } from "@aztec/pxe/server";

import { createAztecNodeClient } from "@aztec/aztec.js/node";
import { TxHash } from "@aztec/stdlib/tx/tx-hash";

export type ProofHintStatus = "verified" | "pending" | "missing" | "failed";

type ReceiptLike = {
  status?: string;
  executionResult?: string;
};

type PxeWithReceipt = {
  getTxReceipt?:
    | ((hash: TxHash) => Promise<ReceiptLike | null | undefined>)
    | ((hash: string) => Promise<ReceiptLike | null | undefined>);
};

export const verifyStoredProofHint = async (
  pxe: PXE,
  stored: StoredProofHint
): Promise<ProofHintStatus> => {
  const getReceipt = (pxe as unknown as PxeWithReceipt).getTxReceipt;
  if (typeof getReceipt !== "function") return "pending";

  try {
    // Different PXE client bundles have slightly different `getTxReceipt`
    // signatures (some accept `TxHash`, others accept a hex string). Try both.
    const txHashObj = TxHash.fromString(stored.txHash);
    let receipt: ReceiptLike | null | undefined;
    try {
      receipt = await (getReceipt as (h: TxHash) => Promise<ReceiptLike>).call(
        pxe,
        txHashObj
      );
    } catch {
      receipt = await (getReceipt as (h: string) => Promise<ReceiptLike>).call(
        pxe,
        stored.txHash
      );
    }
    if (!receipt) return "pending";

    if (receipt.executionResult && receipt.executionResult !== "success") {
      return "failed";
    }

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
      case "pending":
        return "pending";
      case "dropped":
      case "failed":
      case "reverted":
        return "failed";
      default:
        return "pending";
    }
  } catch {
    return "pending";
  }
};

/**
 * Resolves hint status against the rollup via the Aztec node RPC. Prefer this when
 * PXE or extension receipts lag behind chain inclusion (e.g. after reload).
 */
export const verifyStoredProofHintOnAztecNode = async (
  nodeUrl: string,
  txHash: string
): Promise<ProofHintStatus> => {
  const url = nodeUrl.trim();
  if (!url) return "pending";

  try {
    const node = createAztecNodeClient(url);
    const receipt = await node.getTxReceipt(TxHash.fromString(txHash));

    if (receipt.isDropped()) return "pending";
    if (receipt.isPending()) return "pending";
    if (receipt.isMined()) {
      if (receipt.hasExecutionReverted()) return "failed";
      return "verified";
    }
    return "pending";
  } catch {
    return "pending";
  }
};
