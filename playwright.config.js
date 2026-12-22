import { defineConfig } from "@playwright/test";
// The tests always build and serve their own copy with the made-up settings of .env.test,
// so they can never run against the live shop's data.
const address = "http://127.0.0.1:4274";
const vite = "npx vite";
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 4,
  timeout: 45_000,
  use: { baseURL: address, channel: "chrome" },
  webServer: {
    command: `${vite} build --mode test --outDir dist-test --emptyOutDir && ${vite} preview --outDir dist-test --host 127.0.0.1 --port 4274 --strictPort`,
    url: address,
    reuseExistingServer: false,
  },
});
