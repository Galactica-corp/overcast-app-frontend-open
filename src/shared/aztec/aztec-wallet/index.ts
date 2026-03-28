/**
 * AztecWallet - Modular wallet connection library for Aztec
 *
 * A wagmi-like wallet connection library that handles the complexity of
 * connecting to Aztec wallets, managing PXE instances, and network switching.
 *
 * ## Quick Start
 *
 * @example
 * ```tsx
 * import {
 *   AztecWalletProvider,
 *   createAztecWalletConfig,
 * } from './aztec-wallet';
 * import { ConnectButton } from './components/wallet';
 *
 * const config = createAztecWalletConfig({
 *   networks: [{ name: 'devnet', nodeUrl: 'https://devnet.aztec.network' }],
 *   showNetworkPicker: 'full',
 *   walletGroups: {
 *     embedded: true,
 *     evmWallets: ['metamask', 'rabby'],
 *     aztecWallets: ['azguard'],
 *   },
 * });
 *
 * function App() {
 *   return (
 *     <AztecWalletProvider config={config}>
 *       <ConnectButton />
 *     </AztecWalletProvider>
 *   );
 * }
 * ```
 *
 * ## Wallet Types
 *
 * - **Embedded**: App manages PXE + internal signing (keys in localStorage)
 * - **External Signer**: App manages PXE + external signing (MetaMask, Rabby)
 * - **Browser Wallet**: Extension manages everything (Azguard)
 *
 * ## Deep Imports
 *
 * Internal modules (stores, services, connector classes) are available via
 * deep imports for advanced use cases, but these are not part of the stable
 * public API and may change without notice:
 *
 * ```ts
 * // ⚠️ Use at your own risk - not part of stable API
 * import { getWalletStore } from './aztec-wallet/store/wallet';
 * import { SharedPXEService } from './aztec-wallet/services/aztec/pxe';
 * ```
 *
 * @packageDocumentation
 */

// PROVIDER
export {
  AztecWalletProvider,
  type AztecWalletProviderProps,
} from "./providers";

// CONFIG
export { createAztecWalletConfig } from "./config";

// HOOKS
export { useAztecWallet } from "./hooks";
export { useIsEvmWalletInstalled } from "./hooks";

// TYPES
export type { AztecWalletConfig } from "./types";
export type { NetworkPreset } from "./types";
export type { WalletGroupsConfig } from "./types";
export type { ConnectionStatus } from "./types";
export { WalletType, ExternalSignerType } from "./types/aztec";
export type {
  WalletConnector,
  WalletConnectorId,
} from "./types/walletConnector";

// TYPE GUARDS
export { isEmbeddedConnector } from "./types/walletConnector";
export { isExternalSignerConnector } from "./types/walletConnector";
export { isBrowserWalletConnector } from "./types/walletConnector";
export { hasAppManagedPXE } from "./types/walletConnector";

// EXECUTION CLIENT
export { useAztecExecutionClient } from "./hooks";
export { createWalletExecutionClient } from "./client/createExecutionClient";
