import { Dev } from "../pages/dev";
import "./styles/index.css";
import { BrowserRouter, Route, Routes } from "react-router";

export const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dev />} />
      </Routes>
    </BrowserRouter>
  );
};
