import { BrowserRouter, Route, Routes } from "react-router";

import "./styles/index.css";
import { Layout } from "pages/ui/layout";
import { ThemeProvider } from "shared/providers/theme";

import { CertificatesPage } from "../pages/certificates";
import { Dev } from "../pages/dev";
import { ProofsPage } from "../pages/proofs";

export const App = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dev />} />
            <Route path="/certificates" element={<CertificatesPage />} />
            <Route path="/proofs" element={<ProofsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};
