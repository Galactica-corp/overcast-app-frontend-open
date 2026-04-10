export * from "./types";

import type { DeploymentConfig } from "./types";

import devnetDeployment from "./devnet.json";
import sandboxDeployment from "./sandbox.json";
import testnetDeployment from "./testnet.json";
import {
  DEFAULT_SANDBOX_DEPLOYMENT,
  DEFAULT_DEVNET_DEPLOYMENT,
  DEFAULT_TESTNET_DEPLOYMENT,
  DEFAULT_MAINNET_DEPLOYMENT,
} from "./types";

export const getSandboxDeployment = (): DeploymentConfig => {
  try {
    return sandboxDeployment as DeploymentConfig;
  } catch {
    return DEFAULT_SANDBOX_DEPLOYMENT;
  }
};

export const getDevnetDeployment = (): DeploymentConfig => {
  try {
    return devnetDeployment as DeploymentConfig;
  } catch {
    return DEFAULT_DEVNET_DEPLOYMENT;
  }
};

export const getTestnetDeployment = () => {
  try {
    return testnetDeployment as DeploymentConfig;
  } catch {
    return DEFAULT_TESTNET_DEPLOYMENT;
  }
};

export const getMainnetDeployment = () => {
  try {
    throw Error();
  } catch {
    return DEFAULT_MAINNET_DEPLOYMENT;
  }
};
