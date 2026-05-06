import { useState, useCallback } from "react";

import type { ContractArtifact } from "@aztec/aztec.js/abi";
import type { AuthWitness } from "@aztec/stdlib/auth-witness";
import type { FeePaymentMethodType } from "shared/aztec/aztec-wallet/config/feePaymentContracts";
import type {
  ArgsOf,
  MethodsOf,
} from "shared/aztec/aztec-wallet/types/execution";

import {
  hasAppManagedPXE,
  isBrowserWalletConnector,
  useAztecWallet,
} from "shared/aztec/aztec-wallet";
import { createFeePaymentMethod } from "shared/aztec/aztec-wallet/services/aztec/feePayment";
import { waitForBrowserWalletReceipt } from "shared/aztec/aztec-wallet/utils/txReceipt";
import { captureAppException } from "shared/sentry";
import { DEFAULT_FEE_PAYMENT_METHOD } from "shared/store/feePayment";

import { AztecAddress } from "@aztec/aztec.js/addresses";
import { Contract, type ContractBase } from "@aztec/aztec.js/contracts";

/**
 * Result of a contract write operation.
 */
export interface WriteContractResult {
  success: boolean;
  txHash?: string;
  error?: string;
  data?: unknown;
}

interface UseWriteContractOptions {
  /** Timeout for transaction confirmation (ms) - used by embedded wallet */
  timeout?: number;
  /** Receipt polling options - used by browser wallet */
  receiptPolling?: {
    intervalMs?: number;
    maxAttempts?: number;
  };
}

/**
 * Type helper to extract contract type from a contract class.
 * Uses the static `at` method signature to infer the contract instance type.
 */
type ContractClassFor<TContract extends ContractBase> = {
  artifact: ContractArtifact;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  at: (...args: any[]) => TContract;
};

interface WriteContractParams<
  TContract extends ContractBase,
  TMethod extends MethodsOf<TContract> = MethodsOf<TContract>,
> {
  /** Contract class - used for type inference and artifact */
  contract: ContractClassFor<TContract>;
  /** Contract address */
  address: string;
  /** Method name to call */
  functionName: TMethod;
  /** Method arguments */
  args: ArgsOf<TContract, TMethod>;
  /** Fee payment method to use (defaults to DEFAULT_FEE_PAYMENT_METHOD) */
  feePaymentMethod?: FeePaymentMethodType;
  /** Optional auth witnesses (e.g. for use_privately with check_certificate) */
  authWitnesses?: AuthWitness[];
}

const getChainFromCaipAccount = (caipAccount: string): string => {
  const parts = caipAccount.split(":");
  return `${parts[0]}:${parts[1]}`;
};

/**
 * Hook for executing write operations on Aztec contracts.
 * Handles both embedded and browser wallet flows automatically.
 * Uses the global fee payment method from Settings.
 *
 * @example
 * ```tsx
 * const { writeContract, isPending } = useWriteContract();
 *
 * // TypeScript infers the method type from functionName
 * await writeContract({
 *   contract: DripperContract,
 *   address: dripperAddress,
 *   functionName: 'drip_to_private',
 *   args: [tokenAddress, 100n],
 * });
 * ```
 */
export const useWriteContract = (options: UseWriteContractOptions = {}) => {
  const { receiptPolling } = options;
  const { connector, account, currentConfig } = useAztecWallet();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const writeContract = useCallback(
    async <
      TContract extends ContractBase,
      TMethod extends MethodsOf<TContract> = MethodsOf<TContract>,
    >(
      params: WriteContractParams<TContract, TMethod>
    ): Promise<WriteContractResult> => {
      const {
        contract,
        address,
        functionName,
        args,
        feePaymentMethod = DEFAULT_FEE_PAYMENT_METHOD,
        authWitnesses,
      } = params;
      const artifact = contract.artifact;
      const functionNameLabel = String(functionName);

      if (!connector || !account) {
        return { success: false, error: "Wallet not connected" };
      }

      setIsPending(true);
      setError(null);

      try {
        if (isBrowserWalletConnector(connector)) {
          const response = await connector.sendTransaction({
            actions: [
              {
                contract: address,
                method: String(functionName),
                args: (args as unknown[]).map((arg) =>
                  typeof arg === "bigint" ? arg.toString() : arg
                ),
              },
            ],
          });

          if (response.status !== "success") {
            const errorMsg = response.error ?? "Transaction failed";
            setError(errorMsg);
            captureAppException(new Error(errorMsg), {
              extra: {
                contractAddress: address,
              },
              fingerprint: [
                "contract_write",
                functionNameLabel,
                "wallet_response",
              ],
              level: "warning",
              tags: {
                area: "contract_write",
                functionName: functionNameLabel,
                phase: "wallet_response",
                walletType: connector.type,
              },
            });
            return { success: false, error: errorMsg };
          }

          const caipAccount = connector.getCaipAccount();
          if (!caipAccount || !response.txHash) {
            return {
              success: true,
              txHash: response.txHash,
              data: response.rawResult,
            };
          }

          const chain = getChainFromCaipAccount(caipAccount);
          const receiptResult = await waitForBrowserWalletReceipt(
            connector,
            response.txHash,
            chain,
            receiptPolling
          );

          if (receiptResult.success === false) {
            setError(receiptResult.error);
            captureAppException(new Error(receiptResult.error), {
              extra: {
                contractAddress: address,
                txHash: response.txHash,
              },
              fingerprint: ["contract_write", functionNameLabel, "receipt"],
              level: "warning",
              tags: {
                area: "contract_write",
                functionName: functionNameLabel,
                phase: "receipt",
                walletType: connector.type,
              },
            });
            return {
              success: false,
              error: receiptResult.error,
              txHash: response.txHash,
            };
          }

          return {
            success: true,
            txHash: response.txHash,
            data: response.rawResult,
          };
        }

        // Handle both Embedded and External Signer connectors (both have app-managed PXE)
        if (hasAppManagedPXE(connector)) {
          const wallet = connector.getWallet();
          if (!wallet) {
            const errorMsg = "Wallet instance not available";
            setError(errorMsg);
            captureAppException(new Error(errorMsg), {
              fingerprint: ["contract_write", functionNameLabel, "wallet"],
              tags: {
                area: "contract_write",
                functionName: functionNameLabel,
                phase: "wallet",
                walletType: connector.type,
              },
            });
            return { success: false, error: errorMsg };
          }

          // Get fee payment method from global store
          const paymentMethod = await createFeePaymentMethod(feePaymentMethod, {
            config: currentConfig?.feePaymentContracts ?? {},
            getSponsoredFeePaymentMethod: () =>
              connector.getSponsoredFeePaymentMethod(),
          });

          const contractAddress = AztecAddress.fromString(address);

          // Create contract instance
          const contract = await Contract.at(contractAddress, artifact, wallet);

          // Get the method and call it
          const method = (
            contract as unknown as {
              methods: Record<string, (...args: unknown[]) => unknown>;
            }
          ).methods[String(functionName)];
          const availableMethods = Object.keys(
            (
              contract as unknown as {
                methods: Record<string, (...args: unknown[]) => unknown>;
              }
            ).methods
          ).sort();

          if (!method) {
            const errorMsg = `Method ${functionNameLabel} not found on contract`;
            setError(errorMsg);
            captureAppException(new Error(errorMsg), {
              extra: {
                availableMethods,
                contractAddress: address,
              },
              fingerprint: [
                "contract_write",
                functionNameLabel,
                "method_not_found",
              ],
              tags: {
                area: "contract_write",
                functionName: functionNameLabel,
                phase: "method",
                walletType: connector.type,
              },
            });
            return { success: false, error: errorMsg };
          }

          const tx = method(...(args as unknown[]));

          // Simulate first to catch revert reasons before sending
          console.log(`[useWriteContract] Simulating ${functionNameLabel}...`);
          try {
            const simulateOpts: {
              from: ReturnType<typeof account.getAddress>;
              authWitnesses?: AuthWitness[];
            } = {
              from: account.getAddress(),
            };
            if (authWitnesses?.length)
              simulateOpts.authWitnesses = authWitnesses;
            const simulateResult = await (
              tx as { simulate: (opts: unknown) => Promise<unknown> }
            ).simulate(simulateOpts);
            console.log(
              `[useWriteContract] Simulation successful:`,
              simulateResult
            );
          } catch (simErr) {
            const simErrorMsg =
              simErr instanceof Error ? simErr.message : "Simulation failed";
            console.error(
              `[useWriteContract] Simulation failed for ${functionNameLabel}:`,
              simErr
            );
            console.error("[useWriteContract] Debug context:", {
              contractAddress: address,
              functionName: functionNameLabel,
              availableMethods,
              from: account.getAddress().toString(),
              authWitnessCount: authWitnesses?.length ?? 0,
            });
            setError(simErrorMsg);
            captureAppException(simErr, {
              extra: {
                authWitnessCount: authWitnesses?.length ?? 0,
                availableMethods,
                contractAddress: address,
                feePaymentMethod,
              },
              fingerprint: ["contract_write", functionNameLabel, "simulation"],
              level: "warning",
              tags: {
                area: "contract_write",
                functionName: functionNameLabel,
                phase: "simulation",
                walletType: connector.type,
              },
            });
            return {
              success: false,
              error: `Simulation failed: ${simErrorMsg}`,
            };
          }

          const result = await (
            tx as { send: (opts: unknown) => Promise<unknown> }
          ).send({
            from: account.getAddress(),
            fee: { paymentMethod },
            ...(authWitnesses?.length ? { authWitnesses } : {}),
          });

          return {
            success: true,
            data: result,
          };
        }

        const errorMsg = "Unknown wallet type";
        setError(errorMsg);
        captureAppException(new Error(errorMsg), {
          fingerprint: ["contract_write", functionNameLabel, "wallet_type"],
          tags: {
            area: "contract_write",
            functionName: functionNameLabel,
            phase: "wallet_type",
          },
        });
        return { success: false, error: errorMsg };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unknown error";
        setError(errorMsg);
        captureAppException(err, {
          extra: {
            authWitnessCount: authWitnesses?.length ?? 0,
            contractAddress: address,
            feePaymentMethod,
          },
          fingerprint: ["contract_write", functionNameLabel, "execute"],
          tags: {
            area: "contract_write",
            functionName: functionNameLabel,
            phase: "execute",
            walletType: connector.type,
          },
        });
        return { success: false, error: errorMsg };
      } finally {
        setIsPending(false);
      }
    },
    [connector, account, currentConfig?.feePaymentContracts, receiptPolling]
  );

  const reset = useCallback(() => {
    setError(null);
    setIsPending(false);
  }, []);

  return {
    writeContract,
    isPending,
    error,
    reset,
  };
};
