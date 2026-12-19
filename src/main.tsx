import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

document.querySelectorAll<HTMLLinkElement>("link[data-async-font]").forEach((link) => {
  link.media = "all";
});

createRoot(document.getElementById("root")!).render(<App />);
