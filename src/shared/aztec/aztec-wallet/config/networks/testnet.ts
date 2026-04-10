import type { NetworkConfig } from "./types";

import { AztecAddress } from "@aztec/stdlib/aztec-address";

import {
  getTestnetDeployment,
  PLACEHOLDER_ADDRESS,
  PLACEHOLDER_SALT,
} from "../deployments";

const ZERO_ADDRESS = AztecAddress.ZERO.toString();
const deployment = getTestnetDeployment();
const certRegistry = deployment.certificateRegistryContract;
const ageCheckRequirement = deployment.ageCheckRequirementContract;
const sanctionListRequirement = deployment.sanctionListRequirementContract;
const basicDisclosure = deployment.basicDisclosureContract;
const shamirDisclosure = deployment.shamirDisclosureContract;
const useCaseExample = deployment.useCaseExampleContract;

/**
 * Devnet configuration for public development network.
 *
 * Contract addresses are hardcoded for the public devnet.
 * Certificate Registry and Use Case Example use placeholders unless deployed to devnet.
 */
export const TESTNET_CONFIG: NetworkConfig = {
  name: "testnet",
  displayName: "Testnet",
  description: "Public development network for testing with real tokens",
  nodeUrl: deployment.nodeUrl,
  certificateRegistryContractAddress:
    certRegistry?.address ?? PLACEHOLDER_ADDRESS,
  certificateRegistryDeploymentSalt: certRegistry?.salt ?? PLACEHOLDER_SALT,
  certificateRegistryAdminAddress:
    deployment.certificateRegistryAdminAddress ?? PLACEHOLDER_ADDRESS,
  ageCheckRequirementContractAddress:
    ageCheckRequirement?.address ?? PLACEHOLDER_ADDRESS,
  ageCheckRequirementDeploymentSalt:
    ageCheckRequirement?.salt ?? PLACEHOLDER_SALT,
  sanctionListRequirementContractAddress:
    sanctionListRequirement?.address ?? PLACEHOLDER_ADDRESS,
  sanctionListRequirementDeploymentSalt:
    sanctionListRequirement?.salt ?? PLACEHOLDER_SALT,
  basicDisclosureContractAddress:
    basicDisclosure?.address ?? PLACEHOLDER_ADDRESS,
  basicDisclosureDeploymentSalt: basicDisclosure?.salt ?? PLACEHOLDER_SALT,
  shamirDisclosureContractAddress:
    shamirDisclosure?.address ?? PLACEHOLDER_ADDRESS,
  shamirDisclosureDeploymentSalt: shamirDisclosure?.salt ?? PLACEHOLDER_SALT,
  shamirDisclosureConstructorArgs: {
    recipientCount:
      deployment.shamirDisclosureConstructorArgs?.recipientCount ?? 0,
    threshold: deployment.shamirDisclosureConstructorArgs?.threshold ?? 0,
    recipients: deployment.shamirDisclosureConstructorArgs?.recipients ?? [
      ZERO_ADDRESS,
      ZERO_ADDRESS,
      ZERO_ADDRESS,
    ],
    participantAddresses: deployment.shamirDisclosureConstructorArgs
      ?.participantAddresses ?? [
      ZERO_ADDRESS,
      ZERO_ADDRESS,
      ZERO_ADDRESS,
      ZERO_ADDRESS,
      ZERO_ADDRESS,
    ],
  },
  useCaseExampleContractAddress: useCaseExample?.address ?? PLACEHOLDER_ADDRESS,
  useCaseExampleDeploymentSalt: useCaseExample?.salt ?? PLACEHOLDER_SALT,
  deployerAddress: deployment.deployer,
  proverEnabled: deployment.proverEnabled,
  isTestnet: true,
  feePaymentContracts: {
    metered: {
      address:
        "0x2ae02a54fd254586fd628ff46b71071bd8db32b63dc5d083f844f2c208a3923c",
      salt: "0x0000000000000000000000000000000000000000000000000000000000000000",
      deployer: AztecAddress.ZERO.toString(),
    },
  },
};
