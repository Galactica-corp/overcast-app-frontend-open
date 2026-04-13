import type { AuthWitness } from "@aztec/stdlib/auth-witness";

import { ProofCard } from "entities/proof";
import { Layout } from "pages/ui/layout";
import { Page } from "pages/ui/page";
import { hasAppManagedPXE, useAztecWallet } from "shared/aztec/aztec-wallet";
import { contractsConfig } from "shared/config/contracts";
import { useContractRegistry } from "shared/context";
import { useWriteContract } from "shared/contracts";
import { useFeePayment } from "shared/store/feePayment";
import { toast } from "shared/ui/toast";

import { Contract } from "@aztec/aztec.js/contracts";
import { Fr } from "@aztec/aztec.js/fields";
import { AztecAddress } from "@aztec/stdlib/aztec-address";
import {
  CalendarSearch,
  FileSearchCorner,
  UserRoundSearch,
} from "lucide-react";

const PROOFS = [
  {
    id: "1",
    title: "KYC Proof",
    subtitle: "ZK Certificate proof",
    avatar: (
      <UserRoundSearch className="text-base-black dark:text-base-white size-7" />
    ),
  },
  {
    id: "2",
    title: "Adult Proof",
    subtitle: "ZK Certificate proof",
    avatar: (
      <CalendarSearch className="text-base-black dark:text-base-white size-7" />
    ),
  },
  {
    id: "3",
    title: "Not on sanction lists",
    subtitle: "ZK Certificate proof",
    avatar: (
      <FileSearchCorner className="text-base-black dark:text-base-white size-7" />
    ),
  },
];

type DisclosureSelector = "basic" | "shamir";

const DISCLOSURE_CONTEXT = new Fr(777);
const DISCLOSURE: DisclosureSelector = "basic";

const ZERO_ADDRESS =
  "0x0000000000000000000000000000000000000000000000000000000000000000";

const isAddressMissing = (address?: string) =>
  !address || address === ZERO_ADDRESS;

export const ProofsPage = () => {
  const { currentConfig, connector, account } = useAztecWallet();
  const { method: feePaymentMethod } = useFeePayment();
  const { register } = useContractRegistry();

  const contractAddress = contractsConfig.useCaseExample.address(currentConfig);

  const { writeContract, isPending: writePending } = useWriteContract();

  const ensureShamirDisclosureRegistered = async (address: string) => {
    if (
      !connector ||
      !hasAppManagedPXE(connector) ||
      !currentConfig ||
      isAddressMissing(address)
    ) {
      return;
    }

    const pxe = connector.getPXE();
    if (!pxe) return;

    const expectedAddress = AztecAddress.fromString(address);

    try {
      const existing = await pxe.getContractInstance(expectedAddress);
      if (existing) return;
    } catch {
      // Continue with registration attempt.
    }

    const [
      { getContractInstanceFromInstantiationParams },
      { ShamirDisclosureContract }
    ] = await Promise.all([
      import("@aztec/aztec.js/contracts"),
      import("shared/artifacts/ShamirDisclosure")
    ]);

    const constructorArgs = currentConfig.shamirDisclosureConstructorArgs;
    const hasConstructorData =
      constructorArgs.recipientCount > 0 &&
      constructorArgs.threshold > 0 &&
      constructorArgs.recipients.every((v) => !isAddressMissing(v)) &&
      constructorArgs.participantAddresses.every((v) => !isAddressMissing(v));
    if (!hasConstructorData) {
      throw new Error(
        "Missing Shamir constructor metadata in sandbox deployment. Re-run `yarn deploy` from repo root so the frontend can register the deployed Shamir contract."
      );
    }

    const deployerAddress = AztecAddress.fromString(
      currentConfig.deployerAddress
    );

    const instance = await getContractInstanceFromInstantiationParams(
      ShamirDisclosureContract.artifact,
      {
        salt: Fr.fromString(currentConfig.shamirDisclosureDeploymentSalt),
        deployer: deployerAddress,
        constructorArgs: [
          constructorArgs.recipientCount,
          constructorArgs.threshold,
          ...constructorArgs.recipients.map((value) =>
            AztecAddress.fromString(value)
          ),
          ...constructorArgs.participantAddresses.map((value) =>
            AztecAddress.fromString(value)
          ),
        ],
        constructorArtifact: "constructor",
      }
    );

    if (!instance.address.equals(expectedAddress)) {
      throw new Error(
        `Shamir constructor mismatch. Computed ${instance.address.toString()} but deployment expects ${expectedAddress.toString()}. Re-run \`yarn deploy\` to refresh sandbox deployment metadata.`
      );
    }

    await pxe.registerContract({
      instance,
      artifact: ShamirDisclosureContract.artifact,
    });
  };

  const createCertificateCheckAuthWitness = async (
    nonce: Fr,
    requirementCheckerAddress: string,
    disclosureAddress: string
  ): Promise<AuthWitness[] | undefined> => {
    if (
      !account ||
      !contractAddress ||
      !currentConfig ||
      !connector ||
      !hasAppManagedPXE(connector)
    ) {
      return undefined;
    }

    const wallet = connector.getWallet();
    if (!wallet) return undefined;

    const userAddress = account.getAddress();
    const certRegistryAddress =
      contractsConfig.certificateRegistry.address(currentConfig);
    const useCaseExampleAddress = AztecAddress.fromString(contractAddress);

    const { CertificateRegistryContract } = await import("shared/artifacts/CertificateRegistry");
    const certRegistry = await Contract.at(
      AztecAddress.fromString(certRegistryAddress),
      CertificateRegistryContract.artifact,
      wallet
    );
    const action = (
      certRegistry as unknown as {
        methods: {
          check_certificate: (
            _user: typeof userAddress,
            _authwitNonce: Fr,
            _requirementChecker: AztecAddress,
            _disclosureContract: AztecAddress,
            _disclosureContext: Fr
          ) => unknown;
        };
      }
    ).methods.check_certificate(
      userAddress,
      nonce,
      AztecAddress.fromString(requirementCheckerAddress),
      AztecAddress.fromString(disclosureAddress),
      DISCLOSURE_CONTEXT
    );
    const intent = { caller: useCaseExampleAddress, action };
    const witness = await wallet.createAuthWit(
      userAddress,
      intent as unknown as Parameters<typeof wallet.createAuthWit>[1]
    );
    return [witness];
  };

  // const handleUsePrivately = async () => {
  //   if (!contractAddress || !account || !currentConfig) return;
  //   // setUsePrivatelyStatus("pending");
  //   const nonce = Fr.random();
  //   try {
  //     const authWitnesses = await createCertificateCheckAuthWitness(
  //       nonce,
  //       currentConfig.ageCheckRequirementContractAddress,
  //       currentConfig.basicDisclosureContractAddress
  //     );
  //     const result = await writeContract({
  //       contract: UseCaseExampleContract,
  //       address: contractAddress,
  //       functionName: "use_privately",
  //       args: [nonce],
  //       feePaymentMethod,
  //       authWitnesses,
  //     });
  //     if (result.success) {
  //       console.log("sucess", result);
  //       // setUsePrivatelyStatus("success");
  //       // success("Use case executed", "use_privately completed successfully");
  //     } else {
  //       // setUsePrivatelyStatus("idle");
  //       // toastError("Failed", result.error ?? "Unknown error");
  //     }
  //   } catch (err) {
  //     console.error(err);
  //     // setUsePrivatelyStatus("idle");
  //     // toastError(
  //     //   "Failed",
  //     //   err instanceof Error ? err.message : "Unknown error"
  //     // );
  //   }
  // };

  const handleSanctionLists = async () => {
    const sanctionListAddress =
      currentConfig.sanctionListRequirementContractAddress;
    const basicDisclosureAddress = currentConfig.basicDisclosureContractAddress;
    const shamirDisclosureAddress =
      currentConfig.shamirDisclosureContractAddress;
    const selectedDisclosure: string = DISCLOSURE;

    const selectedDisclosureAddress =
      selectedDisclosure === "basic"
        ? basicDisclosureAddress
        : shamirDisclosureAddress;
    const nonce = Fr.random();

    try {
      await register("sanctionListRequirement");
      if (selectedDisclosure === "shamir") {
        await ensureShamirDisclosureRegistered(selectedDisclosureAddress);
      }

      const authWitnesses = await createCertificateCheckAuthWitness(
        nonce,
        sanctionListAddress,
        selectedDisclosureAddress
      );

      const { UseCaseExampleContract } = await import("shared/artifacts/UseCaseExample");
      const result = await writeContract({
        contract: UseCaseExampleContract,
        address: contractAddress,
        functionName: "demo_custom_contracts" as never,
        args: [nonce, sanctionListAddress, selectedDisclosureAddress] as never,
        feePaymentMethod,
        authWitnesses,
      });

      if (result.success) {
        console.log("sanction list proof generation success");
        toast.show({ title: "Use case executed" });
      } else {
        console.log(result.error);
        // setUsePrivatelyStatus("idle");
        // toastError("Failed", result.error ?? "Unknown error");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleAgeCheck = async () => {
    const ageCheckAddress = currentConfig.ageCheckRequirementContractAddress;
    const basicDisclosureAddress = currentConfig.basicDisclosureContractAddress;
    const shamirDisclosureAddress =
      currentConfig.shamirDisclosureContractAddress;
    const selectedDisclosure: string = DISCLOSURE;

    const selectedDisclosureAddress =
      selectedDisclosure === "basic"
        ? basicDisclosureAddress
        : shamirDisclosureAddress;
    const nonce = Fr.random();

    try {
      if (selectedDisclosure === "shamir") {
        await ensureShamirDisclosureRegistered(selectedDisclosureAddress);
      }

      const authWitnesses = await createCertificateCheckAuthWitness(
        nonce,
        ageCheckAddress,
        selectedDisclosureAddress
      );

      const { UseCaseExampleContract } = await import("shared/artifacts/UseCaseExample");
      const result = await writeContract({
        contract: UseCaseExampleContract,
        address: contractAddress,
        functionName: "demo_custom_contracts" as never,
        args: [nonce, ageCheckAddress, selectedDisclosureAddress] as never,
        feePaymentMethod,
        authWitnesses,
      });
      if (result.success) {
        console.log("age check success");
        toast.show({ title: "Use case executed" });
      } else {
        console.log(result.error);
        // setUsePrivatelyStatus("idle");
        // toastError("Failed", result.error ?? "Unknown error");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Layout>
      <Page className="gap-6">
        <Page.Title className="font-red-hat-display text-center text-[36px] leading-11.25 font-semibold tracking-[-0.72px] dark:text-[#e7dfe1]">
          Demo Proofs
        </Page.Title>

        <div className="flex flex-wrap gap-4.5">
          {PROOFS.map((proof) => (
            <ProofCard
              key={proof.id}
              title={proof.title}
              subtitle={proof.subtitle}
              avatar={proof.avatar}
              className="flex-1"
              isLoading={writePending}
              onGenerate={() => {
                proof.id === "2" && handleAgeCheck();
                proof.id === "3" && handleSanctionLists();
              }}
            />
          ))}
        </div>
      </Page>
    </Layout>
  );
};
