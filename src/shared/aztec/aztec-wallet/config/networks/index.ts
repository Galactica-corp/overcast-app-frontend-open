export * from "./types";
export * from "./constants";
export * from "./sandbox";
export * from "./testnet";
export * from "./mainnet";

import type { NetworkConfig } from "./types";

import { SANDBOX_CONFIG } from "./sandbox";
import { TESTNET_CONFIG } from "./testnet";

export const AVAILABLE_NETWORKS: NetworkConfig[] = [
  SANDBOX_CONFIG,
  TESTNET_CONFIG,
];
