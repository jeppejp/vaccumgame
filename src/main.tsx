import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { browserStorage, loadSave } from "./save/storage";
import { App } from "./ui/App";
import "./ui/global.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

createRoot(root).render(
  <StrictMode>
    <App loaded={loadSave(browserStorage())} />
  </StrictMode>,
);
