import { useState } from "react";

import { CertificateCard } from "entities/certificate";
import { Layout } from "pages/ui/layout";
import { Page } from "pages/ui/page";
import { useCertificates } from "shared/queries/use-certificates/use-certificates";
import { Spinner } from "shared/ui/spinner";
import { cn } from "shared/utils/cn";

import { ShieldCheck } from "lucide-react";

type Tab = "active" | "expired";

const PHASE_LABEL: Record<NonNullable<ReturnType<typeof useCertificates>["phase"]>, string> = {
  "registering-contract": "Connecting to registry…",
  "syncing-guardians": "Syncing guardians…",
  fetching: "Loading certificates — up to a minute",
};

export const CertificatesPage = () => {
  const [tab, setTab] = useState<Tab>("active");
  const { certificates, isLoading, isFetching, phase } = useCertificates();

  console.log(certificates);

  const showLoading = (isLoading || isFetching) && certificates.length === 0;
  const phaseLabel = phase ? PHASE_LABEL[phase] : "Loading certificates…";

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

          {showLoading && (
            <div className="flex w-full flex-col items-center justify-center gap-3 py-8 text-center">
              <Spinner />
              <span className="font-inter text-brand-orange text-sm font-medium">
                {phaseLabel}
              </span>
            </div>
          )}

          {!showLoading && !certificates.length && (
            <div className="text-base-white/30 flex w-full items-center justify-center py-8 text-center">
              You have no certificates
            </div>
          )}
        </div>
      </Page>
    </Layout>
  );
};
