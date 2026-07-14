import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "app/app";
import { AuthProvider } from "app/auth/auth-provider";
import { createMagicLinkVerificationController } from "app/auth/magic-link-verification";

const magicLinkVerification = createMagicLinkVerificationController();
const shouldHydrateSession = window.location.pathname !== "/auth/verify";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthProvider hydrateOnMount={shouldHydrateSession}>
      <BrowserRouter>
        <App magicLinkVerification={magicLinkVerification} />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>,
);
