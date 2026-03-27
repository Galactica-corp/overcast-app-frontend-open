import { EcdsaRAccountContract } from "@aztec/accounts/ecdsa/lazy";
import { Fr } from "@aztec/aztec.js/fields";
import { createAztecNodeClient } from "@aztec/aztec.js/node";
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

async function initPXE(nodeUrl: string) {
  const aztecNode = createAztecNodeClient(nodeUrl);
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
  salt: Fr,
) {
  const accountContract = new EcdsaRAccountContract(signingKey);
  const accountManager = await AccountManager.create(wallet, secretKey, accountContract, salt);
  const account = await accountManager.getAccount();
  const instance = accountManager.getInstance();
  const artifact = await accountManager.getAccountContract().getContractArtifact();
  await wallet.registerContract(instance, artifact, accountManager.getSecretKey());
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

  const { accountManager } = await buildAccount(wallet, secretKey, signingKey, salt);

  // Deploy (non-fatal if it fails — account may already be on-chain)
  try {
    const deployMethod = await accountManager.getDeployMethod();
    await deployMethod.send().wait({ timeout: 90 });
  } catch (err) {
    console.warn("[embedded-wallet] Deploy skipped or failed:", err instanceof Error ? err.message : err);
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
      envSecretKey.startsWith("0x") ? envSecretKey.slice(2, 66) : envSecretKey.slice(0, 64),
      "hex",
    );
    const salt = Fr.fromString(import.meta.env.VITE_COMMON_SALT ?? "1337");
    const { accountManager } = await buildAccount(wallet, secretKey, signingKey, salt);
    return accountManager.address.toString();
  }

  // Try saved credentials
  const saved = loadCredentials();
  if (!saved) throw new Error("No saved embedded account found");

  const secretKey = Fr.fromString(saved.secretKey);
  const signingKey = Buffer.from(saved.signingKey, "hex");
  const salt = Fr.fromString(saved.salt);
  const { accountManager } = await buildAccount(wallet, secretKey, signingKey, salt);
  return accountManager.address.toString();
}
