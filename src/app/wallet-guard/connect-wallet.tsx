import { useState } from "react";

import { ConnectionCard } from "entities/connection/ui/connection-card";
import { Footer } from "pages/ui/layout";
import Logo from "shared/assets/svgs/logo-gradient.svg?react";
import WalletIcon from "shared/assets/svgs/wallet.svg?react";
import { useAztecWallet } from "shared/aztec/aztec-wallet";
import { useTheme } from "shared/providers/theme";

import { SelectNetwork } from "./select-network";

const lightScreenshot = "/connect-page-bg-light.png";
const darkScreenshot = "/connect-page-bg-dark.png";

const WALLETS = [
  {
    id: "embedded",
    name: "Embedded Wallet",
    description: "Quick setup, no extension needed",
  },
  {
    id: "aztec",
    name: "Aztec Wallet",
    description: "Azguard and other Aztec wallets",
  },
  {
    id: "evm",
    name: "EVM Wallet",
    description: "MetaMask, Rabby, and more",
  },
] as const;

export const ConnectWallet = () => {
  const [step, setStep] = useState<"network" | "wallet">("network");

  if (step === "network") {
    return <SelectNetwork onContinue={() => setStep("wallet")} />;
  }

  return <ConnectWalletStep />;
};

const ConnectWalletStep = () => {
  const { theme } = useTheme();
  const {
    connect,
    isConnected,
    isConnecting,
    connectors,
    connectingConnectorId,
    status,
    error,
  } = useAztecWallet();

  console.log({ isConnected, isConnecting, connectors, status, error });

  const connectWallet = (connectorId: string) => {
    void connect(connectorId).catch(() => {
      // Connection errors are stored in wallet state and reported by the wallet store.
    });
  };

  const handleEmbeddedWalletConnect = () => {
    connectWallet("embedded");
  };
  const handleConnectAztecWallet = () => {
    connectWallet("azguard");
  };
  const handleMetamaskConnectWallet = () => {
    connectWallet("metamask");
  };

  const loadingDescription =
    status === "deploying"
      ? "Deploying account — up to a minute"
      : status === "connecting"
        ? "Connecting…"
        : undefined;

  return (
    <div className="flex min-h-dvh">
      {/* Left panel */}
      <div className="dark:bg-base-black flex max-w-160 min-w-120 flex-1 flex-col bg-[#efe9ea]">
        {/* Logo */}
        <div className="flex items-end px-8 py-8">
          <Logo />
        </div>

        {/* Main content */}
        <div className="flex flex-1 flex-col items-center justify-center px-8">
          <div className="flex w-full max-w-90 flex-col gap-8">
            {/* Header */}
            <div className="flex flex-col gap-3">
              <h1 className="font-red-hat-display text-base-black text-[36px] leading-11.25 font-semibold tracking-[-0.02em] dark:text-[#e7dfe1]">
                Connect Wallet
              </h1>
              <p className="font-inter text-sm text-gray-600 dark:text-gray-400">
                Choose how you want to connect. Each option offers a different
                balance of convenience and security.
              </p>
            </div>

            {/* Connection cards */}
            <div className="flex flex-col gap-3">
              {WALLETS.map(({ id, name, description }) => (
                <ConnectionCard
                  key={id}
                  name={name}
                  description={description}
                  loadingDescription={loadingDescription}
                  isLoading={connectingConnectorId === id}
                  icon={<WalletIcon />}
                  onClick={() => {
                    if (id === "embedded") return handleEmbeddedWalletConnect();
                    if (id === "aztec") return handleConnectAztecWallet();
                    if (id === "evm") return handleMetamaskConnectWallet();
                    //
                  }}
                />
              ))}
            </div>

            {/* Sign up row */}
            <div className="flex items-baseline justify-center gap-1">
              <p className="font-inter text-sm text-gray-600">
                Don&apos;t have an account?
              </p>
              <button className="font-inter text-brand-orange text-sm font-medium dark:text-[#e7dfe1]">
                Create wallet
              </button>
            </div>
          </div>
        </div>

        <Footer withLink={false} className="px-8" />
      </div>

      {/* Right panel */}
      <div className="relative flex flex-1 flex-col gap-10 overflow-hidden bg-[#e7dfe1] pt-24 pr-0 pl-20 dark:bg-[#1c1b1b]">
        {/* Quote */}
        <p className="font-red-hat-display text-base-black relative z-10 max-w-160.5 pr-16 text-[36px] leading-11 font-medium tracking-[-0.02em] dark:text-[#e7dfe1]">
          Prove compliance — without revealing who you are.{" "}
          <span className="text-brand-orange">Privacy is the new trust.</span>
        </p>

        <div className="relative mt-auto h-auto w-full grow">
          <img
            src={theme === "light" ? lightScreenshot : darkScreenshot}
            alt=""
            className="absolute right-0 bottom-0 size-full object-contain mix-blend-lighten"
            aria-hidden
          />
        </div>
      </div>
    </div>
  );
};
