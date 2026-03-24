import { BrowserRouter, Route, Routes } from "react-router";

import "./styles/index.css";
import { ThemeProvider } from "shared/providers/theme";

import { Dev } from "../pages/dev";

export const App = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dev />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};
