import { useState } from "react";

import { GuardianCard } from "entities/guardian";
import { Layout } from "pages/ui/layout";
import { Page } from "pages/ui/page";
import { useAztecWallet } from "shared/aztec/aztec-wallet";
import { cn } from "shared/utils/cn";

import { Shield } from "lucide-react";

const GUARDIANS = [
  {
    id: "overcast",
    name: "Overcast",
    url: "guardian.overcast.fi/",
    totalIssued: 1234,
    logo: <Shield className="text-base-black dark:text-base-white" />,
  },
  // {
  //   id: "medium",
  //   name: "Medium",
  //   url: "zk.medium.com",
  //   totalIssued: 1234,
  //   logo: <MediumLogo />,
  // },
  // {
  //   id: "linear",
  //   name: "Linear Guardian",
  //   url: "dev.linear.app/start",
  //   totalIssued: 1234,
  //   logo: <LinearLogo />,
  // },
];

export const GuardiansPage = () => {
  const { address } = useAztecWallet();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleGetCertificate = () => {
    window.open(
      `https://guardian.overcast.fi/?userAddress=${address}`,
      "_blank"
    );
  };

  return (
    <Layout withBg={false}>
      <Page className="gap-6">
        {/* Header */}
        <div className="flex flex-col items-center gap-1 text-center">
          <Page.Title className="font-red-hat-display text-4xl leading-11.25 font-semibold tracking-[-0.72px] dark:text-[#e7dfe1]">
            Guardians
          </Page.Title>
          <p className="font-inter text-sm text-gray-600">
            Select a KYC Guardian to verify your identity and issue your ZK
            Certificate.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-3 gap-4.5">
          {GUARDIANS.map((guardian) => {
            const isDimmed = hoveredId !== null && hoveredId !== guardian.id;
            return (
              <GuardianCard
                key={guardian.id}
                name={guardian.name}
                url={guardian.url}
                totalIssued={guardian.totalIssued}
                logo={guardian.logo}
                className={cn(
                  "flex-1 transition-[filter,opacity] duration-200",
                  isDimmed && "opacity-50 blur-[10px]"
                )}
                onGetCertificate={handleGetCertificate}
                onMouseEnter={() => setHoveredId(guardian.id)}
                onMouseLeave={() => setHoveredId(null)}
              />
            );
          })}
        </div>
      </Page>
    </Layout>
  );
};
