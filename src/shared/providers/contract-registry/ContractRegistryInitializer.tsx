import { useEffect, useMemo, useRef, type PropsWithChildren } from "react";

import type { PXE } from "@aztec/pxe/server";
import type { NetworkConfig } from "shared/aztec/aztec-wallet/config/networks";
import type {
  ContractConfigMap,
  ContractNames,
  IContractRegistry,
} from "shared/contract-registry";

import { hasAppManagedPXE, useAztecWallet } from "shared/aztec/aztec-wallet";
import { contractsConfig } from "shared/config/contracts";
import { getNetworkArtifacts } from "shared/config/networkArtifacts";
import {
  ContractRegistry,
  getContractsForConfig,
} from "shared/contract-registry";
import { captureAppException } from "shared/sentry";
import { useContractRegistryStore } from "shared/store/contractRegistry";
import { toast } from "shared/ui/toast";

import { AztecAddress } from "@aztec/aztec.js/addresses";

const getInitialContracts = <T extends ContractConfigMap>(
  contracts: T
): ContractNames<T>[] =>
  (Object.entries(contracts) as [ContractNames<T>, T[keyof T]][])
    .filter(([, config]) => !config.lazyRegister)
    .map(([name]) => name);

const checkContractsCached = async <T extends ContractConfigMap>(
  pxeInstance: PXE,
  contractsList: ContractNames<T>[],
  contracts: T,
  networkConfig: NetworkConfig
): Promise<boolean> => {
  if (contractsList.length === 0) return true;
  const results = await Promise.all(
    contractsList.map(async (name) => {
      const contractConfig = contracts[name];
      if (!contractConfig) return false;
      const expectedAddress = AztecAddress.fromString(
        contractConfig.address(networkConfig)
      );
      const existing = await pxeInstance.getContractInstance(expectedAddress);
      return Boolean(existing);
    })
  );
  return results.every(Boolean);
};

interface ContractRegistryInitializerProps extends PropsWithChildren {
  showTimingToast?: boolean;
}

export const ContractRegistryInitializer = ({
  children,
  showTimingToast = true,
}: ContractRegistryInitializerProps) => {
  const { connector, isPXEInitialized, isConnected, currentConfig } =
    useAztecWallet();
  const setRegistry = useContractRegistryStore((s) => s.setRegistry);
  const setStatus = useContractRegistryStore((s) => s.setStatus);
  const setError = useContractRegistryStore((s) => s.setError);

  const pxe = hasAppManagedPXE(connector) ? connector.getPXE() : null;
  const isReady = isConnected && isPXEInitialized && pxe !== null;

  const contracts = useMemo(
    () =>
      getContractsForConfig(
        contractsConfig,
        getNetworkArtifacts(currentConfig.name)
      ),
    [currentConfig]
  );
  const initialContracts = useMemo(
    () => getInitialContracts(contracts),
    [contracts]
  );

  const registryRef = useRef<IContractRegistry<ContractConfigMap> | null>(null);
  const initializingRef = useRef(false);

  useEffect(() => {
    if (!isReady || initializingRef.current || !pxe) return;
    initializingRef.current = true;

    (async () => {
      try {
        const registry = new ContractRegistry(pxe, contracts, currentConfig);
        registryRef.current = registry;
        setRegistry(registry);

        const allCached = await checkContractsCached(
          pxe,
          initialContracts,
          contracts,
          currentConfig
        );
        const start = performance.now();
        await registry.registerAll(initialContracts);
        const elapsedMs = performance.now() - start;

        if (showTimingToast && initialContracts.length > 0) {
          toast.show({
            title: `Contracts loaded in ${elapsedMs.toFixed(0)}ms`,
            description: `${initialContracts.length} contract(s) • ${
              allCached ? "Cached in PXE" : "Fresh registration"
            }`,
            duration: 8000,
          });
        }

        setStatus("ready");
        setError(undefined);
      } catch (err) {
        const registrationError =
          err instanceof Error ? err : new Error(String(err));
        captureAppException(registrationError, {
          extra: {
            contracts: initialContracts,
            network: currentConfig.name,
          },
          fingerprint: ["contract_registry", "initialize", currentConfig.name],
          tags: {
            area: "contract_registry",
            network: currentConfig.name,
            phase: "initialize",
          },
        });
        setError(registrationError);
        setStatus("error");
      } finally {
        initializingRef.current = false;
      }
    })();
  }, [
    isReady,
    pxe,
    contracts,
    currentConfig,
    initialContracts,
    setRegistry,
    setStatus,
    setError,
    showTimingToast,
  ]);

  return <>{children}</>;
};
