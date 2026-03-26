import { ProofCard } from "entities/proof";
import { Layout } from "pages/ui/layout";
import { Page } from "pages/ui/page";

const imgAvatars =
  "http://localhost:3845/assets/8304aa6bed7b296502d4b940c0ad232534994d3b.png";

const KycAvatar = () => (
  <div className="relative size-full overflow-hidden rounded-[10px]">
    <img
      alt=""
      className="absolute max-w-none"
      style={{
        width: "470.66%",
        height: "313.78%",
        left: "-32.38%",
        top: "-22.89%",
      }}
      src={imgAvatars}
    />
  </div>
);

const AdultAvatar = () => (
  <div className="relative size-full overflow-hidden rounded-[10px]">
    <img
      alt=""
      className="absolute max-w-none"
      style={{
        width: "470.66%",
        height: "313.78%",
        left: "-136.13%",
        top: "-22.89%",
      }}
      src={imgAvatars}
    />
  </div>
);

const SanctionAvatar = () => (
  <div className="relative size-full overflow-hidden rounded-[10px]">
    <img
      alt=""
      className="absolute max-w-none"
      style={{
        width: "470.66%",
        height: "313.78%",
        left: "-344.65%",
        top: "-22.89%",
      }}
      src={imgAvatars}
    />
  </div>
);

const PROOFS = [
  {
    id: "1",
    title: "KYC Proof",
    subtitle: "ZK Certificate proof",
    avatar: <KycAvatar />,
  },
  {
    id: "2",
    title: "Adult Proof",
    subtitle: "ZK Certificate proof",
    avatar: <AdultAvatar />,
  },
  {
    id: "3",
    title: "Not on sanction lists",
    subtitle: "ZK Certificate proof",
    avatar: <SanctionAvatar />,
  },
];

export const ProofsPage = () => {
  return (
    <Layout>
      <Page className="gap-6">
        <Page.Title className="font-red-hat-display text-center text-[36px] leading-11.25 font-semibold tracking-[-0.72px] dark:text-[#e7dfe1]">
          Demo Proofs
        </Page.Title>

        <div className="flex flex-wrap gap-4.5">
          {PROOFS.map((proof) => (
            <ProofCard
              key={proof.id}
              title={proof.title}
              subtitle={proof.subtitle}
              avatar={proof.avatar}
              className="flex-1"
            />
          ))}
        </div>
      </Page>
    </Layout>
  );
};
