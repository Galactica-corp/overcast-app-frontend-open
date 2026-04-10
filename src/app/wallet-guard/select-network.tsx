import type { AztecNetwork } from "shared/aztec/aztec-wallet/config/networks/constants";

import { ConnectionCard } from "entities/connection/ui/connection-card";
import { Footer } from "pages/ui/layout";
import Logo from "shared/assets/svgs/logo-gradient.svg?react";
import { useAztecWallet } from "shared/aztec/aztec-wallet";
import { useNetworkOptions } from "shared/aztec/aztec-wallet/store/network";
import { useTheme } from "shared/providers/theme";

import { BookCheck, CodeXml, FlaskConical, Rocket } from "lucide-react";

const lightScreenshot = "/connect-page-bg-light.png";
const darkScreenshot = "/connect-page-bg-dark.png";

interface SelectNetworkProps {
  onContinue: () => void;
}

export const SelectNetwork = ({ onContinue }: SelectNetworkProps) => {
  const { config, switchNetwork } = useAztecWallet();
  const { theme } = useTheme();

  const networkOptions = useNetworkOptions(
    config.networks.map((n) => ({ aztecNetwork: n.name, nodeUrl: n.nodeUrl }))
  );

  const handleContinue = (selected: string) => {
    switchNetwork(selected as AztecNetwork);
    onContinue();
  };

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
                Select Network
              </h1>
              <p className="font-inter text-sm text-gray-600 dark:text-gray-400">
                Choose the network you want to connect to.
              </p>
            </div>

            {/* Network cards */}
            <div className="flex flex-col gap-3">
              {networkOptions.map((option) => {
                const icon = (
                  <>
                    {option.value === "devnet" && (
                      <CodeXml className="size-6" />
                    )}
                    {option.value === "mainnet" && (
                      <Rocket className="size-6" />
                    )}
                    {option.value === "sandbox" && (
                      <FlaskConical className="size-6" />
                    )}
                    {option.value === "testnet" && (
                      <BookCheck className="size-6" />
                    )}
                  </>
                );
                return (
                  <ConnectionCard
                    key={option.value}
                    name={option.label}
                    description={option.description}
                    isLoading={false}
                    icon={icon}
                    onClick={
                      !option.disabled
                        ? () => handleContinue(option.value)
                        : undefined
                    }
                    className={
                      option.disabled
                        ? "cursor-not-allowed opacity-50"
                        : undefined
                    }
                  />
                );
              })}
            </div>
          </div>
        </div>

        <Footer withLink={false} className="px-8" />
      </div>

      {/* Right panel */}
      <div className="relative flex flex-1 flex-col gap-10 overflow-hidden bg-[#e7dfe1] pt-24 pr-0 pl-20 dark:bg-[#1c1b1b]">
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
