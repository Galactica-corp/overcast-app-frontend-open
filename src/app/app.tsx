import { BrowserRouter, Route, Routes } from "react-router";

import { AztecWalletProvider } from "shared/providers/aztec-wallet";
import { RqProvider } from "shared/providers/rq";
import { ThemeProvider } from "shared/providers/theme";

import { Toaster } from "sonner";

import { CertificatesPage } from "../pages/certificates";
import { Dev } from "../pages/dev";
import { GuardiansPage } from "../pages/guardians";
import { ProofsPage } from "../pages/proofs";
import { WalletGuard } from "./wallet-guard/wallet-guard";
import "./styles/index.css";

export const App = () => {
  return (
    <AztecWalletProvider>
      <RqProvider>
        <ThemeProvider>
          <Toaster position="bottom-right" />
          <BrowserRouter>
            <Routes>
              <Route element={<WalletGuard />}>
                <Route path="/dev" element={<Dev />} />
                <Route path="/" element={<GuardiansPage />} />
                <Route path="/certificates" element={<CertificatesPage />} />
                <Route path="/proofs" element={<ProofsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ThemeProvider>
      </RqProvider>
    </AztecWalletProvider>
  );
};
