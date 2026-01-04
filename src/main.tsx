import { createRoot } from "react-dom/client";
import App from "./App";
import "./globals.css";

const root = createRoot(document.getElementById("root")!);
root.render(<App />);

// Register the simple service worker placed in /sw.js (public folder).
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((err) => {
      // Registration failed - this is non-fatal for the prototype.
      // Keep the console message for debugging when testing PWA behavior.
      // eslint-disable-next-line no-console
      console.warn("Service worker registration failed:", err);
    });
  });
}