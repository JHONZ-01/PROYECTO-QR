import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(__dirname, "pages");

const BRAND_ROUTES = {
  "/instagram": "/pages/instagram.html",
  "/facebook": "/pages/facebook.html",
  "/smartpay": "/pages/smartpay.html",
};

function pageInputs() {
  const inputs = {
    main: path.resolve(__dirname, "index.html"),
  };

  try {
    for (const file of readdirSync(pagesDir)) {
      if (!file.endsWith(".html")) continue;
      const name = file.replace(/\.html$/, "");
      inputs[name] = path.resolve(pagesDir, file);
    }
  } catch {
    // pages/ se genera en prebuild/predev
  }

  return inputs;
}

function brandRoutesPlugin() {
  return {
    name: "brand-routes",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url?.split("?")[0];
        if (url && BRAND_ROUTES[url]) {
          req.url = BRAND_ROUTES[url];
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url?.split("?")[0];
        if (url && BRAND_ROUTES[url]) {
          req.url = BRAND_ROUTES[url];
        }
        next();
      });
    },
  };
}

export default defineConfig({
  publicDir: "public",
  appType: "mpa",
  plugins: [brandRoutesPlugin()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: pageInputs(),
    },
  },
  server: {
    open: "/",
  },
});
