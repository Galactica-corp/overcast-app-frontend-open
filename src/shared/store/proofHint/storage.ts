export type StoredProofHint = {
  txHash: string;
  timestamp: number;
  requirementChecker: string;
  disclosureContract: string;
  disclosureContext: string;
};

export const proofHintKey = (
  proofName: string,
  userAddress: string,
  networkName: string
) => `proofHint:${proofName}:${networkName}:${userAddress}`;

export const readProofHint = (
  proofName: string,
  userAddress: string,
  networkName: string
): StoredProofHint | null => {
  try {
    const raw = localStorage.getItem(
      proofHintKey(proofName, userAddress, networkName)
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredProofHint;
    if (!parsed?.txHash || typeof parsed.timestamp !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
};

export const writeProofHint = (
  proofName: string,
  userAddress: string,
  networkName: string,
  record: StoredProofHint
) => {
  localStorage.setItem(
    proofHintKey(proofName, userAddress, networkName),
    JSON.stringify(record)
  );
};

export const clearProofHint = (
  proofName: string,
  userAddress: string,
  networkName: string
) => {
  localStorage.removeItem(proofHintKey(proofName, userAddress, networkName));
};
