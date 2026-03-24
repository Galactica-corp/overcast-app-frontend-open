import { Layout } from "pages/ui/layout";
import { ThemeSwitcher } from "shared/providers/theme";
import { Button } from "shared/ui/button";
import { Select } from "shared/ui/select";

const NETWORK_OPTIONS = [
  { value: "devnet", label: "Devnet" },
  { value: "testnet", label: "Testnet" },
  { value: "mainnet", label: "Mainnet" },
];

export const Dev = () => {
  return (
    <Layout>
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
      </div>
    </Layout>
  );
};
