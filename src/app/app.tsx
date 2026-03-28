import { BrowserRouter, Route, Routes } from "react-router";

import { AztecWalletProvider } from "shared/providers/aztec-wallet";
import { ThemeProvider } from "shared/providers/theme";

import { Toaster } from "sonner";

import { CertificatesPage } from "../pages/certificates";
import { Dev } from "../pages/dev";
import { GuardiansPage } from "../pages/guardians";
import "./styles/index.css";
import { ProofsPage } from "../pages/proofs";
import { WalletGuard } from "./wallet-guard/wallet-guard";

export const App = () => {
  return (
    <AztecWalletProvider>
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
    </AztecWalletProvider>
  );
};
