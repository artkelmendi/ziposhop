// The shared styles come first, so a component's own styles win over them.
import "./styles/storefront.css";
import "./styles/loading.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import BrandIntro from "./components/BrandIntro";
import CatalogProvider from "./data/CatalogContext";
import { siteOpen } from "./data/siteStatus";
import { normalizeAddress } from "./lib/routes";
import { preloadCategoryImage } from "./lib/categoryImages";
import { lockScreenHeight } from "./lib/screenLock";
import { PrivacyProvider } from "./components/PrivacyConsent";
import ClosedPage from "./pages/ClosedPage";

lockScreenHeight();
normalizeAddress();
if (siteOpen) preloadCategoryImage(window.location.href);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {siteOpen ? (
      <BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}>
        <PrivacyProvider>
          <BrandIntro>
            <CatalogProvider>
              <App />
            </CatalogProvider>
          </BrandIntro>
        </PrivacyProvider>
      </BrowserRouter>
    ) : (
      <ClosedPage />
    )}
  </StrictMode>,
);
