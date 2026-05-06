import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";

import { AztecWalletProvider } from "shared/providers/aztec-wallet";
import { ContractRegistryInitializer } from "shared/providers/contract-registry";
import { RqProvider } from "shared/providers/rq";
import { ThemeProvider } from "shared/providers/theme";

import * as Sentry from "@sentry/react";
import { Toaster } from "sonner";

import { WalletGuard } from "./wallet-guard/wallet-guard";
import "./styles/index.css";

const SentryRoutes = Sentry.withSentryReactRouterV7Routing(Routes);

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

const AppErrorFallback = ({ resetError }: { resetError: () => void }) => (
  <main className="bg-base-white text-base-black flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center dark:bg-[#1c1b1b] dark:text-[#e7dfe1]">
    <h1 className="font-red-hat-display text-3xl font-semibold">
      Something went wrong
    </h1>
    <p className="max-w-md text-sm text-gray-600 dark:text-gray-400">
      Refresh the page or return to the previous workflow.
    </p>
    <button
      type="button"
      className="bg-brand-orange text-base-white rounded px-4 py-2 text-sm font-medium"
      onClick={resetError}
    >
      Try again
    </button>
  </main>
);

export const App = () => {
  return (
    <Sentry.ErrorBoundary fallback={AppErrorFallback}>
      <AztecWalletProvider>
        <ContractRegistryInitializer>
          <RqProvider>
            <ThemeProvider>
              <Toaster position="bottom-right" />
              <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                  <SentryRoutes>
                    <Route element={<WalletGuard />}>
                      <Route path="/dev" element={<Dev />} />
                      <Route path="/" element={<GuardiansPage />} />
                      <Route
                        path="/certificates"
                        element={<CertificatesPage />}
                      />
                      <Route path="/proofs" element={<ProofsPage />} />
                    </Route>
                  </SentryRoutes>
                </Suspense>
              </BrowserRouter>
            </ThemeProvider>
          </RqProvider>
        </ContractRegistryInitializer>
      </AztecWalletProvider>
    </Sentry.ErrorBoundary>
  );
};
