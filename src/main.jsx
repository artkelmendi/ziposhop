// The shared styles come first, so a component's own styles win over them.
import "./styles/storefront.css";
import "./styles/loading.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import BrandIntro from "./components/BrandIntro";
import CatalogProvider from "./data/CatalogContext";
import { normalizeAddress } from "./lib/routes";
import { preloadCategoryImage } from "./lib/categoryImages";
import { lockScreenHeight } from "./lib/screenLock";
import { PrivacyProvider } from "./components/PrivacyConsent";

lockScreenHeight();
normalizeAddress();
preloadCategoryImage(window.location.href);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}>
      <PrivacyProvider>
        <BrandIntro>
          <CatalogProvider>
            <App />
          </CatalogProvider>
        </BrandIntro>
      </PrivacyProvider>
    </BrowserRouter>
  </StrictMode>,
);
