import { BrowserRouter, Route, Routes } from "react-router";

import { ThemeProvider } from "shared/providers/theme";

import { CertificatesPage } from "../pages/certificates";
import { Dev } from "../pages/dev";
import { GuardiansPage } from "../pages/guardians";
import { ProofsPage } from "../pages/proofs";
import "./styles/index.css";

export const App = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dev />} />
          <Route path="/guardians" element={<GuardiansPage />} />
          <Route path="/certificates" element={<CertificatesPage />} />
          <Route path="/proofs" element={<ProofsPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};
