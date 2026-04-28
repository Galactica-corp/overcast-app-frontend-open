export * from "./types";

import type { DeploymentConfig } from "./types";

import sandboxDeployment from "./sandbox.json";
import testnetDeployment from "./testnet.json";
import {
  DEFAULT_SANDBOX_DEPLOYMENT,
  DEFAULT_TESTNET_DEPLOYMENT,
  DEFAULT_MAINNET_DEPLOYMENT,
} from "./types";

const asTuple3 = (value: unknown): [string, string, string] => {
  if (!Array.isArray(value) || value.length !== 3) {
    throw new Error("Expected an array of exactly 3 strings");
  }
  return [String(value[0]), String(value[1]), String(value[2])];
};

const asTuple5 = (value: unknown): [string, string, string, string, string] => {
  if (!Array.isArray(value) || value.length !== 5) {
    throw new Error("Expected an array of exactly 5 strings");
  }
  return [
    String(value[0]),
    String(value[1]),
    String(value[2]),
    String(value[3]),
    String(value[4]),
  ];
};

export const getSandboxDeployment = (): DeploymentConfig => {
  try {
    return sandboxDeployment as DeploymentConfig;
  } catch {
    return DEFAULT_SANDBOX_DEPLOYMENT;
  }
};

export const getTestnetDeployment = (): DeploymentConfig => {
  try {
    type TestnetDeploymentJson = Omit<
      DeploymentConfig,
      "shamirDisclosureConstructorArgs"
    > & {
      shamirDisclosureConstructorArgs?: {
        recipientCount: number;
        threshold: number;
        recipients: unknown;
        participantAddresses: unknown;
      };
    };

    const raw = testnetDeployment as unknown as TestnetDeploymentJson;
    const args = raw.shamirDisclosureConstructorArgs;

    const config: DeploymentConfig = {
      ...raw,
      shamirDisclosureConstructorArgs: args
        ? {
            recipientCount: args.recipientCount,
            threshold: args.threshold,
            recipients: asTuple3(args.recipients),
            participantAddresses: asTuple5(args.participantAddresses),
          }
        : undefined,
    };

    return config;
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
