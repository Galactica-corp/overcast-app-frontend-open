import { Layout } from "pages/ui/layout";
import { ThemeSwitcher } from "shared/providers/theme";
import { Button } from "shared/ui/button";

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
    </Layout>
  );
};
