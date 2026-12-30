import { defineConfig } from "@playwright/test";

const port = 3210;

/* Motion is tested against real time: a virtual clock stops the browser's animation timeline. */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: 3,
  // A safety net, not a measure: on a busy computer a sound test can take long.
  timeout: 45_000,
  reporter: "list",
  use: { baseURL: `http://localhost:${port}`, channel: "chrome", locale: "fa-IR" },
  webServer: {
    command: `npm run build && npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
