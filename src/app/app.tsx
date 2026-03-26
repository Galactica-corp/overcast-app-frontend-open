import { BrowserRouter, Route, Routes } from "react-router";

import { ThemeProvider } from "shared/providers/theme";

import { Toaster } from "sonner";

import { CertificatesPage } from "../pages/certificates";
import { ConnectPage } from "../pages/connect";
import { Dev } from "../pages/dev";
import { GuardiansPage } from "../pages/guardians";
import { ProofsPage } from "../pages/proofs";
import "./styles/index.css";

export const App = () => {
  return (
    <ThemeProvider>
      <Toaster position="bottom-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ConnectPage />} />
          <Route path="/dev" element={<Dev />} />
          <Route path="/guardians" element={<GuardiansPage />} />
          <Route path="/certificates" element={<CertificatesPage />} />
          <Route path="/proofs" element={<ProofsPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};
