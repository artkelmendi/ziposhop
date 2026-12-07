import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { copyFile, mkdir } from "node:fs/promises";

const directoryPages = ["produktet", "kontakti", "pyetje", "privatesia", "admin"];

function cleanPageUrls() {
  return {
    name: "clean-page-urls",
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = new URL(request.url, "http://localhost");
        const page = directoryPages.find(name => url.pathname === `/${name}/` || url.pathname === `/${name}`);
        if (page) request.url = `/${page}.html${url.search}`;
        next();
      });
    },
    async writeBundle(options) {
      for (const page of directoryPages) {
        await mkdir(resolve(options.dir, page), { recursive: true });
        await copyFile(resolve(options.dir, `${page}.html`), resolve(options.dir, page, "index.html"));
      }
      // GitHub Pages serves 404.html (with a 404 status) for unknown paths; the app renders its own not-found page.
      await copyFile(resolve(options.dir, "index.html"), resolve(options.dir, "404.html"));
    },
  };
}

// Absolute address used by link previews (WhatsApp, Instagram, Facebook) and search engines.
// Override with SITE_URL when the storefront moves to its own domain.
const siteUrl = (process.env.SITE_URL || "https://artkelmendi.github.io/ziposhop/").replace(/\/?$/, "/");
const escapeAttribute = value => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const store = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: "ZIPO Mobil Shop",
  description: "Telefona, motorë elektrikë, trotineta, tableta dhe aksesorë në Pejë.",
  url: siteUrl,
  image: siteUrl + "assets/og-image.jpg",
  logo: siteUrl + "assets/icon-512.png",
  telephone: "+383 44 856 416",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rr. Mbretëresha Teutë",
    addressLocality: "Pejë",
    addressCountry: "XK",
  },
  sameAs: ["https://www.instagram.com/mobilshopzipo/"],
};

function shareMetadata() {
  return {
    name: "share-metadata",
    transformIndexHtml: {
      order: "pre",
      handler(html, context) {
        if (context.filename.endsWith("admin.html")) return html;
        const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || "ZIPO Mobil Shop";
        const description = html.match(/name="description"\s+content="([^"]*)"/)?.[1] || store.description;
        const tags = [
          '<meta property="og:type" content="website" />',
          '<meta property="og:site_name" content="ZIPO Mobil Shop" />',
          '<meta property="og:locale" content="sq_AL" />',
          `<meta property="og:title" content="${escapeAttribute(title)}" />`,
          `<meta property="og:description" content="${escapeAttribute(description)}" />`,
          `<meta property="og:image" content="${siteUrl}assets/og-image.jpg" />`,
          '<meta property="og:image:width" content="1200" />',
          '<meta property="og:image:height" content="630" />',
          '<meta property="og:image:alt" content="ZIPO Mobil Shop — telefona dhe lëvizje elektrike në Pejë" />',
          '<meta name="twitter:card" content="summary_large_image" />',
          '<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" />',
          '<link rel="manifest" href="/manifest.webmanifest" />',
        ];
        if (/[\\/]index\.html$/.test(context.filename))
          tags.push(`<script type="application/ld+json">${JSON.stringify(store).replace(/</g, "\\u003c")}</script>`);
        return html.replace(/\s*<\/head>/, `\n    ${tags.join("\n    ")}\n  </head>`);
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), cleanPageUrls(), shareMetadata()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, "index.html"),
        catalog: resolve(import.meta.dirname, "produktet.html"),
        contact: resolve(import.meta.dirname, "kontakti.html"),
        faq: resolve(import.meta.dirname, "pyetje.html"),
        privacy: resolve(import.meta.dirname, "privatesia.html"),
        admin: resolve(import.meta.dirname, "admin.html"),
      },
    },
  },
});
