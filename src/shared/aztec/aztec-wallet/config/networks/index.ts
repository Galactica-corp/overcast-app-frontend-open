export * from "./types";
export * from "./constants";
export * from "./sandbox";
export * from "./devnet";

import type { NetworkConfig } from "./types";

import { DEVNET_CONFIG } from "./devnet";
import { SANDBOX_CONFIG } from "./sandbox";

export const AVAILABLE_NETWORKS: NetworkConfig[] = [
  SANDBOX_CONFIG,
  DEVNET_CONFIG,
];
