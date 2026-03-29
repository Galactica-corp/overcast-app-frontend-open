import { useState } from "react";

import { GuardianCard } from "entities/guardian";
import { Layout } from "pages/ui/layout";
import { Page } from "pages/ui/page";
import { useAztecWallet } from "shared/aztec/aztec-wallet";
import { cn } from "shared/utils/cn";

// Loom logo vectors
const imgLoom =
  "http://localhost:3845/assets/29cb9251efcf763eb38abb9a9ae5ab3d1fbbb2b6.svg";

// Linear logo vectors
const imgLinearV1 =
  "http://localhost:3845/assets/35badeb93aa1fdd09fa4ef460a6913e90f7dcadd.svg";
const imgLinearV2 =
  "http://localhost:3845/assets/734d227fb88f7591d253916ae4e8a02112eaa8f3.svg";
const imgLinearV3 =
  "http://localhost:3845/assets/97db1210b6d4c37d208707b9a084b4dde5d89bd7.svg";
const imgLinearV4 =
  "http://localhost:3845/assets/b7dbb38a3746e12db8fbf41fe6425188129b1be7.svg";
const imgLinearV5 =
  "http://localhost:3845/assets/90315eb8f780e3c44000f32bf3c4821efab9a41a.svg";

// Medium logo
const imgMediumBg =
  "http://localhost:3845/assets/fd18cd7056427ab917d852115bf833a7f5bb1da5.svg";
const imgMediumLogo =
  "http://localhost:3845/assets/7de2cd6e8f6160e8f26e25dc46dbc3cce4d5b760.svg";

const LoomLogo = () => (
  <div className="relative size-full">
    <img alt="" className="absolute block size-full max-w-none" src={imgLoom} />
  </div>
);

const LinearLogo = () => (
  <div className="relative size-full overflow-hidden">
    <div className="absolute inset-[6.25%]">
      <img
        alt=""
        className="absolute block size-full max-w-none"
        src={imgLinearV1}
      />
    </div>
    <div className="absolute inset-[54.31%_54.31%_24.39%_24.4%]">
      <img
        alt=""
        className="absolute block size-full max-w-none"
        src={imgLinearV2}
      />
    </div>
    <div className="absolute inset-[43.82%_43.82%_24.08%_24.08%]">
      <img
        alt=""
        className="absolute block size-full max-w-none"
        src={imgLinearV3}
      />
    </div>
    <div className="absolute inset-[36.18%_36.17%_26.14%_26.15%]">
      <img
        alt=""
        className="absolute block size-full max-w-none"
        src={imgLinearV4}
      />
    </div>
    <div className="absolute inset-[24.04%_24.04%_30.33%_30.33%]">
      <img
        alt=""
        className="absolute block size-full max-w-none"
        src={imgLinearV5}
      />
    </div>
  </div>
);

const MediumLogo = () => (
  <div className="relative size-full">
    <img
      alt=""
      className="absolute block size-full max-w-none"
      style={{ inset: "calc(6.25% - 0.88px)" }}
      src={imgMediumBg}
    />
    <img
      alt=""
      className="absolute block size-full max-w-none"
      style={{
        inset:
          "calc(25.93% - 0.48px) calc(21.09% - 0.58px) calc(27.39% - 0.45px) calc(20.12% - 0.6px)",
      }}
      src={imgMediumLogo}
    />
  </div>
);

const GUARDIANS = [
  {
    id: "loom",
    name: "Loom",
    url: "dev.loom.com/zk",
    totalIssued: 1234,
    logo: <LoomLogo />,
  },
  {
    id: "medium",
    name: "Medium",
    url: "zk.medium.com",
    totalIssued: 1234,
    logo: <MediumLogo />,
  },
  {
    id: "linear",
    name: "Linear Guardian",
    url: "dev.linear.app/start",
    totalIssued: 1234,
    logo: <LinearLogo />,
  },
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
        <div className="flex flex-wrap gap-4.5">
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
