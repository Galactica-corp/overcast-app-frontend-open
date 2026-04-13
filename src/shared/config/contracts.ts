import { AztecAddress } from "@aztec/aztec.js/addresses";
import { Fr } from "@aztec/aztec.js/fields";

import { createContractConfig, getDeployerAddress } from "../contract-registry";

const DISCLOSURE_CONTEXT = 777;

/**
 * Edit this file to add/remove contracts for your application.
 *
 * By default, all contracts are registered at initialization.
 * Set `lazyRegister: true` on a contract to only register it on-demand.
 */
export const contractsConfig = createContractConfig({
  /**
   * Certificate Registry, Age Check Requirement, and Use Case Example are deployed by the root script
   * (scripts/deploy_contract.ts) with a real deployer account, not universal deploy.
   * So we must use config.deployerAddress for instantiation params to match the
   * deployed addresses. getDeployerAddress(config) returns ZERO for sandbox (used
   * for Dripper/Token which use universal deploy from the demo deploy script).
   */
  certificateRegistry: {
    artifact: async () => {
      const { CertificateRegistryContract } = await import("shared/artifacts/CertificateRegistry");
      return CertificateRegistryContract.artifact;
    },
    contract: () => import("shared/artifacts/CertificateRegistry").then(m => m.CertificateRegistryContract),
    address: (config) => config.certificateRegistryContractAddress,
    deployParams: (config) => ({
      salt: Fr.fromString(config.certificateRegistryDeploymentSalt),
      deployer: config.deployerAddress
        ? AztecAddress.fromString(config.deployerAddress)
        : getDeployerAddress(config),
      constructorArgs: [config.certificateRegistryAdminAddress],
      constructorArtifact: "constructor",
    }),
  },

  basicDisclosure: {
    artifact: async () => {
      const { BasicDisclosureContract } = await import("shared/artifacts/BasicDisclosure");
      return BasicDisclosureContract.artifact;
    },
    contract: () => import("shared/artifacts/BasicDisclosure").then(m => m.BasicDisclosureContract),
    address: (config) => config.basicDisclosureContractAddress,
    deployParams: (config) => ({
      salt: Fr.fromString(config.basicDisclosureDeploymentSalt),
      deployer: config.deployerAddress
        ? AztecAddress.fromString(config.deployerAddress)
        : getDeployerAddress(config),
      constructorArgs: [
        AztecAddress.fromString(config.certificateRegistryAdminAddress),
      ],
      constructorArtifact: "constructor",
    }),
  },

  ageCheckRequirement: {
    artifact: async () => {
      const { AgeCheckRequirementContract } = await import("shared/artifacts/AgeCheckRequirement");
      return AgeCheckRequirementContract.artifact;
    },
    contract: () => import("shared/artifacts/AgeCheckRequirement").then(m => m.AgeCheckRequirementContract),
    address: (config) => config.ageCheckRequirementContractAddress,
    deployParams: (config) => ({
      salt: Fr.fromString(config.ageCheckRequirementDeploymentSalt),
      deployer: config.deployerAddress
        ? AztecAddress.fromString(config.deployerAddress)
        : getDeployerAddress(config),
      constructorArgs: [18],
      constructorArtifact: "constructor",
    }),
    lazyRegister: true,
  },

  sanctionListRequirement: {
    artifact: async () => {
      const { SanctionListRequirementContract } = await import("shared/artifacts/SanctionListRequirement");
      return SanctionListRequirementContract.artifact;
    },
    contract: () => import("shared/artifacts/SanctionListRequirement").then(m => m.SanctionListRequirementContract),
    address: (config) => config.sanctionListRequirementContractAddress,
    deployParams: (config) => ({
      salt: Fr.fromString(config.sanctionListRequirementDeploymentSalt),
      deployer: config.deployerAddress
        ? AztecAddress.fromString(config.deployerAddress)
        : getDeployerAddress(config),
      constructorArgs: [
        AztecAddress.fromString(config.certificateRegistryAdminAddress),
      ],
      constructorArtifact: "constructor",
    }),
    lazyRegister: true,
  },

  useCaseExample: {
    artifact: async () => {
      const { UseCaseExampleContract } = await import("shared/artifacts/UseCaseExample");
      return UseCaseExampleContract.artifact;
    },
    contract: () => import("shared/artifacts/UseCaseExample").then(m => m.UseCaseExampleContract),
    address: (config) => config.useCaseExampleContractAddress,
    deployParams: (config) => ({
      salt: Fr.fromString(config.useCaseExampleDeploymentSalt),
      deployer: config.deployerAddress
        ? AztecAddress.fromString(config.deployerAddress)
        : getDeployerAddress(config),
      constructorArgs: [
        config.certificateRegistryContractAddress,
        config.ageCheckRequirementContractAddress,
        config.basicDisclosureContractAddress,
        DISCLOSURE_CONTEXT,
      ],
      constructorArtifact: "constructor",
    }),
    lazyRegister: true,
  },
});
