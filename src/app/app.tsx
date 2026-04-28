import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";

import { AztecWalletProvider } from "shared/providers/aztec-wallet";
import { ContractRegistryInitializer } from "shared/providers/contract-registry";
import { RqProvider } from "shared/providers/rq";
import { ThemeProvider } from "shared/providers/theme";

import { Toaster } from "sonner";

import { WalletGuard } from "./wallet-guard/wallet-guard";
import "./styles/index.css";

// Lazy load page components - they won't be in the initial bundle
const CertificatesPage = lazy(() =>
  import("../pages/certificates").then((m) => ({ default: m.CertificatesPage }))
);
const Dev = lazy(() =>
  import("../pages/dev").then((m) => ({ default: m.Dev }))
);
const GuardiansPage = lazy(() =>
  import("../pages/guardians").then((m) => ({ default: m.GuardiansPage }))
);
const ProofsPage = lazy(() =>
  import("../pages/proofs").then((m) => ({ default: m.ProofsPage }))
);

// Simple loading fallback
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="text-lg">Loading...</div>
  </div>
);

export const App = () => {
  return (
    <AztecWalletProvider>
      <ContractRegistryInitializer>
        <RqProvider>
          <ThemeProvider>
            <Toaster position="bottom-right" />
            <BrowserRouter>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route element={<WalletGuard />}>
                    <Route path="/dev" element={<Dev />} />
                    <Route path="/" element={<GuardiansPage />} />
                    <Route path="/certificates" element={<CertificatesPage />} />
                    <Route path="/proofs" element={<ProofsPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </ThemeProvider>
        </RqProvider>
      </ContractRegistryInitializer>
    </AztecWalletProvider>
  );
};
