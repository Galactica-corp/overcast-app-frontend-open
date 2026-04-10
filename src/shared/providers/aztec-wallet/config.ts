import { createAztecWalletConfig } from "shared/aztec/aztec-wallet";

export const config = createAztecWalletConfig({
  networks: [
    { name: "devnet", nodeUrl: "https://v4-devnet-2.aztec-labs.com" },
    { name: "sandbox", nodeUrl: "http://localhost:8080" },
    { name: "testnet", nodeUrl: "https://rpc.testnet.aztec-labs.com" },
    { name: "mainnet", nodeUrl: "" },
  ],
  walletGroups: {
    embedded: true, // встроенный кошелёк (localStorage)
    evmWallets: ["metamask", "rabby"], // EVM кошельки (EIP-6963)
    aztecWallets: ["azguard"], // браузерные расширения
  },
});
