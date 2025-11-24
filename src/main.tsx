import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
// Import CSS - Vite will handle optimization
import "./styles-minimal.css";

// Initialize HMR connection handler in development
if (import.meta.env.DEV) {
  import('./utils/hmrConnectionHandler').then(() => {
    console.log('[HMR] Connection handler loaded');
  }).catch(error => {
    console.warn('[HMR] Failed to load connection handler:', error);
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
