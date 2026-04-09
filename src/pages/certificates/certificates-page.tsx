import { useState } from "react";

import { CertificateCard } from "entities/certificate";
import { Layout } from "pages/ui/layout";
import { Page } from "pages/ui/page";
import { useCertificates } from "shared/queries/use-certificates/use-certificates";
import { cn } from "shared/utils/cn";

import { ShieldCheck } from "lucide-react";

const imgMediumBg =
  "http://localhost:3845/assets/3c216a228014ccfd6d1a9ebbca1516693e01451a.svg";
const imgMediumLogo =
  "http://localhost:3845/assets/772c916e2ea8b9098392dd7879228650444761a9.svg";

type Tab = "active" | "expired";

// @ts-ignore
const CERTIFICATES = [
  { id: "1", type: "zkKYC Certificate", name: "Medium" },
  { id: "2", type: "zkKYC Certificate", name: "Medium" },
  { id: "3", type: "zkKYC Certificate", name: "Medium" },
];

// @ts-ignore
const MediumLogo = () => (
  <div className="relative size-full">
    <img
      src={imgMediumBg}
      alt=""
      className="absolute inset-[6%] block size-[88%]"
    />
    <img
      src={imgMediumLogo}
      alt="Medium"
      className="absolute inset-[26%_21%_27%_20%] block size-[59%]"
    />
  </div>
);

export const CertificatesPage = () => {
  const [tab, setTab] = useState<Tab>("active");
  const { certificates } = useCertificates();

  console.log(certificates);

  return (
    <Layout>
      <Page className="gap-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Page.Title className="font-red-hat-display text-[36px] leading-[45px] font-semibold tracking-[-0.72px] dark:text-[#e7dfe1]">
            My Certificates
          </Page.Title>
          <div className="font-inter text-base-black flex gap-5 text-lg font-medium dark:text-[#d5d7da]">
            <button
              onClick={() => setTab("active")}
              className={cn(
                "transition-opacity",
                tab !== "active" && "opacity-35"
              )}
            >
              Active Certificates
            </button>
            <button
              onClick={() => setTab("expired")}
              className={cn(
                "transition-opacity",
                tab !== "expired" && "opacity-35"
              )}
            >
              Expired Certificates
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="flex flex-wrap gap-4.5">
          {certificates.map((cert) => (
            <CertificateCard
              key={cert.uniqueId}
              type={cert.contentType}
              name={cert.guardian}
              className="flex-1"
              logo={<ShieldCheck />}
              // logo={<MediumLogo />}
            />
          ))}

          {!certificates.length && (
            <div className="text-base-white/30 flex w-full items-center justify-center py-8 text-center">
              You have no certificates
            </div>
          )}
          {/* {CERTIFICATES.map((cert) => (
            <CertificateCard
              key={cert.id}
              type={cert.type}
              name={cert.name}
              className="flex-1"
              logo={<MediumLogo />}
            />
          ))} */}
        </div>
      </Page>
    </Layout>
  );
};
