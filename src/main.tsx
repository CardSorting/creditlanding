import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import "./styles.css";

// Initialize HMR connection handler in development
if (import.meta.env.DEV) {
  import('./utils/hmrConnectionHandler').then(({ hmrConnectionHandler }) => {
    console.log('[HMR] Connection handler loaded');
  }).catch(error => {
    console.warn('[HMR] Failed to load connection handler:', error);
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthProvider>
    <App />
    </AuthProvider>
  </React.StrictMode>
);
