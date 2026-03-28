import { CertificateCard } from "entities/certificate";
import { ConnectionCard } from "entities/connection";
import { GuardianCard } from "entities/guardian";
import { ProofCard } from "entities/proof";
import { Layout } from "pages/ui/layout";
import Wallet from "shared/assets/svgs/wallet.svg?react";
import { useAztecWallet } from "shared/aztec/aztec-wallet";
import { ThemeSwitcher } from "shared/providers/theme";
import { Button } from "shared/ui/button";
import { Select } from "shared/ui/select";
import { toast } from "shared/ui/toast";

const NETWORK_OPTIONS = [
  { value: "devnet", label: "Devnet" },
  { value: "sandbox", label: "Sandbox" },
];

export const Dev = () => {
  const { isConnected } = useAztecWallet();

  return (
    <Layout>
      <div>
        <Button
          size="md"
          onClick={() =>
            toast.show({
              title: "Deploy account contract",
              description: "Beginning job 8add887cbc9e9c",
            })
          }
        >
          Show Toast
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <Button size="sm">Get Certificate</Button>
        <Button size="md">Get Certificate</Button>
        <Button size="lg">Get Certificate</Button>
      </div>

      <div>
        <ThemeSwitcher />
      </div>

      <div className="flex items-center gap-3">
        <Select
          options={NETWORK_OPTIONS}
          defaultValue="devnet"
          placeholder="Select network"
        />
        <Select
          options={NETWORK_OPTIONS}
          defaultValue="devnet"
          placeholder="Select network"
        />
      </div>

      <div className="flex flex-wrap gap-4">
        <CertificateCard
          type="zkKYC Certificate"
          name="Low"
          logo={
            <span className="font-red-hat-display text-base-white text-xl font-semibold">
              M
            </span>
          }
        />
        <CertificateCard
          type="zkKYC Certificate"
          name="Medium"
          logo={
            <span className="font-red-hat-display text-base-white text-xl font-semibold">
              M
            </span>
          }
        />
        <CertificateCard
          type="zkKYC Certificate"
          name="High"
          logo={
            <span className="font-red-hat-display text-base-white text-xl font-semibold">
              M
            </span>
          }
        />
      </div>

      <div className="mt-10 flex w-98.25 flex-col gap-3">
        <GuardianCard
          name="Occam"
          url="zk.occam.fi"
          totalIssued={1234}
          logo={
            <img
              src="http://localhost:3845/assets/7de2cd6e8f6160e8f26e25dc46dbc3cce4d5b760.svg"
              alt="Occam"
              className="size-full object-contain"
            />
          }
        />
        <ProofCard
          title="KYC Proof"
          subtitle="ZK Certificate proof"
          avatar={
            <img
              src="http://localhost:3845/assets/8a0d91de2dd45462d638aadec3e3611421459e32.png"
              alt="KYC"
              className="size-full object-cover"
            />
          }
        />
        <ConnectionCard
          name="Embedded Wallet"
          description="Quick setup, no extension needed"
          icon={<Wallet className="text-inherit" />}
        />
      </div>
    </Layout>
  );
};
