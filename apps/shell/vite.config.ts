import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

const REMOTES = {
  transactions: process.env.VITE_REMOTE_TRANSACTIONS ?? "http://localhost:5001",
  reports: process.env.VITE_REMOTE_REPORTS ?? "http://localhost:5002",
  auth: process.env.VITE_REMOTE_AUTH ?? "http://localhost:5003",
};

// https://module-federation.io/ — host (shell) que consome os microfrontends.
export default defineConfig({
  resolve: {
    alias: {
      "@contamais/ui": r("../../packages/ui/src/index.ts"),
      "@contamais/shared": r("../../packages/shared/src/index.ts"),
    },
  },
  plugins: [
    react(),
    federation({
      name: "shell",
      dts: false,
      remotes: {
        transactions: {
          type: "module",
          name: "transactions",
          entry: `${REMOTES.transactions}/remoteEntry.js`,
        },
        reports: {
          type: "module",
          name: "reports",
          entry: `${REMOTES.reports}/remoteEntry.js`,
        },
        auth: {
          type: "module",
          name: "auth",
          entry: `${REMOTES.auth}/remoteEntry.js`,
        },
      },
      shared: {
        react: { singleton: true, requiredVersion: "^18.3.1" },
        "react-dom": { singleton: true, requiredVersion: "^18.3.1" },
      },
    }),
  ],
  server: { port: 5173, strictPort: true },
  build: { target: "esnext" },
});
