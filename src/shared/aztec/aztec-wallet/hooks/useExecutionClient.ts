import { useMemo } from 'react';

import { createWalletExecutionClient } from '../client/createExecutionClient';
import { useFeePaymentStore } from '../store/feePayment';
import { useAztecWallet } from './useAztecWallet';

export const useAztecExecutionClient = () => {
  const { connector, account, isConnected, currentConfig } = useAztecWallet();
  const networkName = currentConfig?.name ?? 'sandbox';
  const defaultFeePaymentMethod = useFeePaymentStore((s) => s.getMethod(networkName));
  const feePaymentConfig = currentConfig?.feePaymentContracts;

  return useMemo(
    () =>
      createWalletExecutionClient({
        connector,
        account,
        isConnected,
        feePaymentConfig,
        defaultFeePaymentMethod,
      }),
    [connector, account, isConnected, feePaymentConfig, defaultFeePaymentMethod]
  );
};
