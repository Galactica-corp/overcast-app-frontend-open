import { EcdsaRAccountContract } from "@aztec/accounts/ecdsa/lazy";
import { Fr } from "@aztec/aztec.js/fields";
import { createAztecNodeClient, type AztecNode } from "@aztec/aztec.js/node";
import { AccountManager } from "@aztec/aztec.js/wallet";
import { poseidon2Hash } from "@aztec/foundation/crypto/poseidon";
import { createPXE } from "@aztec/pxe/client/bundle";
import { getPXEConfig } from "@aztec/pxe/config";

import { MinimalWallet } from "./minimal-wallet";

const STORAGE_KEY = "overcast-embedded-account";

export interface StoredCredentials {
  address: string;
  secretKey: string;
  signingKey: string;
  salt: string;
}

const saveCredentials = (data: StoredCredentials): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
};

const loadCredentials = (): StoredCredentials | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredCredentials) : null;
  } catch {
    return null;
  }
};

export const clearCredentials = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
};

export const hasSavedAccount = (): boolean => {
  if (import.meta.env.VITE_EMBEDDED_ACCOUNT_SECRET_KEY) return true;
  return loadCredentials() !== null;
};

/**
 * Wraps an AztecNode to patch getNodeInfo() responses that are missing the
 * `realProofs` field. The JSON-RPC client validates responses with Zod; if the
 * node is a version that doesn't yet expose `realProofs`, the schema throws
 * before we can read the value. We fall back to a raw fetch and inject the
 * field ourselves.
 */
function patchNodeClient(node: AztecNode, nodeUrl: string): AztecNode {
  return new Proxy(node, {
    get(target, prop) {
      if (prop !== "getNodeInfo") return Reflect.get(target, prop);
      return async () => {
        try {
          return await (target as AztecNode).getNodeInfo();
        } catch {
          // The node didn't include realProofs — fetch raw and inject it.
          const res = await fetch(nodeUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 1,
              method: "node_getNodeInfo",
              params: [],
            }),
          });
          const json = (await res.json()) as { result: Record<string, unknown> };
          return { realProofs: false, ...json.result };
        }
      };
    },
  });
}

async function initPXE(nodeUrl: string) {
  const rawNode = createAztecNodeClient(nodeUrl);
  const aztecNode = patchNodeClient(rawNode, nodeUrl);
  const l1Contracts = await aztecNode.getL1ContractAddresses();
  const config = getPXEConfig();
  config.l1Contracts = l1Contracts;
  config.proverEnabled = import.meta.env.VITE_PROVER_ENABLED === "true";
  const pxe = await createPXE(aztecNode, config);
  const wallet = new MinimalWallet(pxe, aztecNode);
  return { pxe, aztecNode, wallet };
}

async function buildAccount(
  wallet: MinimalWallet,
  secretKey: Fr,
  signingKey: Buffer,
  salt: Fr
) {
  const accountContract = new EcdsaRAccountContract(signingKey);
  const accountManager = await AccountManager.create(
    wallet,
    secretKey,
    accountContract,
    salt
  );
  const account = await accountManager.getAccount();
  const instance = accountManager.getInstance();
  const artifact = await accountManager
    .getAccountContract()
    .getContractArtifact();
  await wallet.registerContract(
    instance,
    artifact,
    accountManager.getSecretKey()
  );
  wallet.addAccount(account);
  return { account, accountManager };
}

/**
 * Create a brand-new embedded account, deploy it, and save credentials.
 */
export async function createEmbeddedAccount(nodeUrl: string): Promise<string> {
  const { wallet } = await initPXE(nodeUrl);

  const salt = Fr.random();
  const secretKey = await poseidon2Hash([Fr.random()]);
  const signingKey = Buffer.from(secretKey.toBuffer().subarray(0, 32));

  const { accountManager } = await buildAccount(
    wallet,
    secretKey,
    signingKey,
    salt
  );

  // Deploy (non-fatal if it fails — account may already be on-chain)
  try {
    const deployMethod = await accountManager.getDeployMethod();
    await deployMethod.send({ from: accountManager.address });
  } catch (err) {
    console.warn(
      "[embedded-wallet] Deploy skipped or failed:",
      err instanceof Error ? err.message : err
    );
  }

  const address = accountManager.address.toString();

  saveCredentials({
    address,
    secretKey: secretKey.toString(),
    signingKey: signingKey.toString("hex"),
    salt: salt.toString(),
  });

  return address;
}

/**
 * Load an existing embedded account from env vars or localStorage.
 */
export async function loadEmbeddedAccount(nodeUrl: string): Promise<string> {
  const { wallet } = await initPXE(nodeUrl);

  // Try env-configured credentials first
  const envSecretKey = import.meta.env.VITE_EMBEDDED_ACCOUNT_SECRET_KEY;
  if (envSecretKey) {
    const secretKey = Fr.fromString(envSecretKey);
    const signingKey = Buffer.from(
      envSecretKey.startsWith("0x")
        ? envSecretKey.slice(2, 66)
        : envSecretKey.slice(0, 64),
      "hex"
    );
    const salt = Fr.fromString(import.meta.env.VITE_COMMON_SALT ?? "1337");
    const { accountManager } = await buildAccount(
      wallet,
      secretKey,
      signingKey,
      salt
    );
    return accountManager.address.toString();
  }

  // Try saved credentials
  const saved = loadCredentials();
  if (!saved) throw new Error("No saved embedded account found");

  const secretKey = Fr.fromString(saved.secretKey);
  const signingKey = Buffer.from(saved.signingKey, "hex");
  const salt = Fr.fromString(saved.salt);
  const { accountManager } = await buildAccount(
    wallet,
    secretKey,
    signingKey,
    salt
  );
  return accountManager.address.toString();
}
