import type { ProofHintStatus } from "shared/store/proofHint";

export const stringifyHash = (hash: unknown): string | null => {
  if (hash == null) return null;
  if (typeof hash === "string") return hash;
  if (typeof hash === "object") {
    const inner = (hash as { hash?: unknown }).hash;
    if (inner && inner !== hash) {
      const innerStr = stringifyHash(inner);
      if (innerStr) return innerStr;
    }
  }
  const asString = (hash as { toString?: () => string }).toString;
  if (typeof asString === "function") {
    const value = asString.call(hash);
    if (value && value !== "[object Object]") return value;
  }
  return null;
};

export const extractTxHash = async (
  data: unknown
): Promise<string | null> => {
  if (!data || typeof data !== "object") return null;

  const obj = data as {
    txHash?: unknown;
    receipt?: { txHash?: unknown };
    getTxHash?: (() => Promise<unknown> | unknown) | unknown;
  };

  const direct = stringifyHash(obj.txHash);
  if (direct) return direct;

  const fromReceipt = stringifyHash(obj.receipt?.txHash);
  if (fromReceipt) return fromReceipt;

  if (typeof obj.getTxHash === "function") {
    try {
      const hash = await (obj.getTxHash as () => Promise<unknown>)();
      const str = stringifyHash(hash);
      if (str) return str;
    } catch (err) {
      console.warn("[extractTxHash] getTxHash() threw:", err);
    }
  }

  return null;
};

export const cardStatusFor = (
  status: ProofHintStatus | "idle",
  hasProof: boolean
): "verified" | "pending" | "failed" | undefined => {
  switch (status) {
    case "verified":
      return "verified";
    case "pending":
      return "pending";
    case "failed":
      return "failed";
    case "missing":
      return hasProof ? "pending" : undefined;
    default:
      return hasProof ? "pending" : undefined;
  }
};
