import { BrowserRouter, Route, Routes } from "react-router";
import "./styles/index.css";
import { Dev } from "./pages/dev";

export const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dev />} />
      </Routes>
    </BrowserRouter>
  );
};
