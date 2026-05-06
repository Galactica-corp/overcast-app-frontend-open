import { useState } from "react";

import type { AuthWitness } from "@aztec/stdlib/auth-witness";

import { ProofCard } from "entities/proof";
import { Layout } from "pages/ui/layout";
import { Page } from "pages/ui/page";
import {
  hasAppManagedPXE,
  isBrowserWalletConnector,
  useAztecWallet,
} from "shared/aztec/aztec-wallet";
import { contractsConfig } from "shared/config/contracts";
import { useRequiredContracts, useWriteContract } from "shared/contracts";
import { captureAppException } from "shared/sentry";
import { useFeePayment } from "shared/store/feePayment";
import { useStoredProofHint } from "shared/store/proofHint";
import { toast } from "shared/ui/toast";

import { Contract } from "@aztec/aztec.js/contracts";
import { Fr } from "@aztec/aztec.js/fields";
import { AztecAddress } from "@aztec/stdlib/aztec-address";
import { CalendarSearch, FileSearchCorner } from "lucide-react";

import { cardStatusFor, extractTxHash } from "./utils";

const PROOFS = [
  // {
  //   id: "1",
  //   title: "KYC Proof",
  //   subtitle: "ZK Certificate proof",
  //   avatar: (
  //     <UserRoundSearch className="text-base-black dark:text-base-white size-7" />
  //   ),
  // },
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

const AGE_CHECK_REQUIRED_CONTRACTS = [
  "useCaseExample",
  "ageCheckRequirement",
] as const;

const SANCTION_LIST_REQUIRED_CONTRACTS = [
  "useCaseExample",
  "sanctionListRequirement",
  "basicDisclosure",
] as const;

const AGE_CHECK_PROOF_NAME = "ageCheck";
const SANCTION_LIST_PROOF_NAME = "sanctionList";

export const ProofsPage = () => {
  const { currentConfig, connector, account, isConnected, isPXEInitialized } =
    useAztecWallet();
  const { method: feePaymentMethod } = useFeePayment();

  const { isReady: ageCheckContractsReady } = useRequiredContracts(
    AGE_CHECK_REQUIRED_CONTRACTS
  );
  const { isReady: sanctionListContractsReady } = useRequiredContracts(
    SANCTION_LIST_REQUIRED_CONTRACTS
  );

  const contractAddress = contractsConfig.useCaseExample.address(currentConfig);

  const { writeContract, isPending: writePending } = useWriteContract();

  const ageCheckHint = useStoredProofHint(AGE_CHECK_PROOF_NAME);
  const sanctionListHint = useStoredProofHint(SANCTION_LIST_PROOF_NAME);

  const [phases, setPhases] = useState<{
    ageCheck: string | null;
    sanctionList: string | null;
  }>({ ageCheck: null, sanctionList: null });

  const setAgeCheckPhase = (phase: string | null) =>
    setPhases((prev) => ({ ...prev, ageCheck: phase }));
  const setSanctionListPhase = (phase: string | null) =>
    setPhases((prev) => ({ ...prev, sanctionList: phase }));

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
      { ShamirDisclosureContract },
    ] = await Promise.all([
      import("@aztec/aztec.js/contracts"),
      import("shared/artifacts/ShamirDisclosure"),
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

    const { CertificateRegistryContract } =
      await import("shared/artifacts/CertificateRegistry");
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

  const handleSanctionLists = async () => {
    if (!isConnected || !isPXEInitialized) {
      toast.show({ title: "Wallet not ready" });
      return;
    }

    if (!sanctionListContractsReady) {
      toast.show({ title: "Contracts not registered yet" });
      return;
    }

    const sanctionListAddress =
      currentConfig.sanctionListRequirementContractAddress;
    const basicDisclosureAddress = currentConfig.basicDisclosureContractAddress;
    const shamirDisclosureAddress =
      currentConfig.shamirDisclosureContractAddress;
    const selectedDisclosure: string = DISCLOSURE;

    if (isAddressMissing(sanctionListAddress)) {
      toast.show({ title: "Sanction list requirement address missing" });
      return;
    }

    const selectedDisclosureAddress =
      selectedDisclosure === "basic"
        ? basicDisclosureAddress
        : shamirDisclosureAddress;
    const nonce = Fr.random();

    try {
      if (selectedDisclosure === "shamir") {
        setSanctionListPhase("Registering Shamir disclosure");
        await ensureShamirDisclosureRegistered(selectedDisclosureAddress);
      }

      setSanctionListPhase("Building auth witness");
      const authWitnesses = await createCertificateCheckAuthWitness(
        nonce,
        sanctionListAddress,
        selectedDisclosureAddress
      );

      setSanctionListPhase("Loading contract artifact");
      const { UseCaseExampleContract } =
        await import("shared/artifacts/UseCaseExample");

      setSanctionListPhase("Generating proof");
      const result = await writeContract({
        contract: UseCaseExampleContract,
        address: contractAddress,
        functionName: "demo_custom_contracts",
        args: [nonce, sanctionListAddress, selectedDisclosureAddress] as never,
        feePaymentMethod,
        authWitnesses,
      });

      if (result.success) {
        toast.show({ title: "Sanction list proof generated" });

        setSanctionListPhase("Reading tx hash");
        const txHash = result.txHash ?? (await extractTxHash(result.data));

        if (txHash) {
          sanctionListHint.save({
            txHash,
            timestamp: Date.now(),
            requirementChecker: sanctionListAddress,
            disclosureContract: selectedDisclosureAddress,
            disclosureContext: DISCLOSURE_CONTEXT.toString(),
          }, isBrowserWalletConnector(connector) ? "verified" : "pending");
        }
      } else {
        toast.show({
          title: result.error ?? "Failed to generate sanction list proof",
        });
      }
    } catch (error) {
      console.error(error);
      captureAppException(error, {
        fingerprint: ["proofs", "sanction_list", "generate"],
        tags: {
          area: "proofs",
          phase: phases.sanctionList ?? "generate",
          proof: SANCTION_LIST_PROOF_NAME,
        },
      });
      toast.show({
        title: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setSanctionListPhase(null);
    }
  };

  const handleAgeCheck = async () => {
    if (!isConnected || !isPXEInitialized) {
      toast.show({ title: "Wallet not ready" });
      return;
    }

    if (!ageCheckContractsReady) {
      toast.show({ title: "Contracts not registered yet" });
      return;
    }

    const ageCheckAddress = currentConfig.ageCheckRequirementContractAddress;
    const basicDisclosureAddress = currentConfig.basicDisclosureContractAddress;
    const shamirDisclosureAddress =
      currentConfig.shamirDisclosureContractAddress;
    const selectedDisclosure: string = DISCLOSURE;

    if (isAddressMissing(ageCheckAddress)) {
      toast.show({ title: "Age check requirement address missing" });
      return;
    }

    const selectedDisclosureAddress =
      selectedDisclosure === "basic"
        ? basicDisclosureAddress
        : shamirDisclosureAddress;
    const nonce = Fr.random();

    try {
      if (selectedDisclosure === "shamir") {
        setAgeCheckPhase("Registering Shamir disclosure");
        await ensureShamirDisclosureRegistered(selectedDisclosureAddress);
      }

      setAgeCheckPhase("Building auth witness");
      const authWitnesses = await createCertificateCheckAuthWitness(
        nonce,
        ageCheckAddress,
        selectedDisclosureAddress
      );

      setAgeCheckPhase("Loading contract artifact");
      const { UseCaseExampleContract } =
        await import("shared/artifacts/UseCaseExample");

      setAgeCheckPhase("Generating proof");
      const result = await writeContract({
        contract: UseCaseExampleContract,
        address: contractAddress,
        functionName: "use_privately",
        args: [nonce],
        feePaymentMethod,
        authWitnesses,
      });

      if (result.success) {
        toast.show({ title: "Age proof generated" });

        setAgeCheckPhase("Reading tx hash");
        const txHash = result.txHash ?? (await extractTxHash(result.data));

        if (txHash) {
          ageCheckHint.save({
            txHash,
            timestamp: Date.now(),
            requirementChecker: ageCheckAddress,
            disclosureContract: selectedDisclosureAddress,
            disclosureContext: DISCLOSURE_CONTEXT.toString(),
          }, isBrowserWalletConnector(connector) ? "verified" : "pending");
        }
      } else {
        toast.show({ title: result.error ?? "Failed to generate age proof" });
      }
    } catch (error) {
      console.error(error);
      captureAppException(error, {
        fingerprint: ["proofs", "age_check", "generate"],
        tags: {
          area: "proofs",
          phase: phases.ageCheck ?? "generate",
          proof: AGE_CHECK_PROOF_NAME,
        },
      });
      toast.show({
        title: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setAgeCheckPhase(null);
    }
  };

  return (
    <Layout>
      <Page className="gap-6">
        <Page.Title className="font-red-hat-display text-center text-[36px] leading-11.25 font-semibold tracking-[-0.72px] dark:text-[#e7dfe1]">
          Demo Proofs
        </Page.Title>

        <div className="grid grid-cols-3 gap-4.5">
          {PROOFS.map((proof) => {
            const hint =
              proof.id === "2"
                ? ageCheckHint
                : proof.id === "3"
                  ? sanctionListHint
                  : null;
            const phase =
              proof.id === "2"
                ? phases.ageCheck
                : proof.id === "3"
                  ? phases.sanctionList
                  : null;
            const cardLoading = phase !== null;
            return (
              <ProofCard
                key={proof.id}
                title={proof.title}
                subtitle={proof.subtitle}
                avatar={proof.avatar}
                className="flex-1"
                isLoading={cardLoading || (writePending && phase !== null)}
                loadingLabel={phase ?? undefined}
                status={
                  hint
                    ? cardStatusFor(hint.status, Boolean(hint.proof))
                    : undefined
                }
                txHash={hint?.proof?.txHash}
                onGenerate={() => {
                  proof.id === "2" && handleAgeCheck();
                  proof.id === "3" && handleSanctionLists();
                }}
              />
            );
          })}
        </div>
      </Page>
    </Layout>
  );
};
