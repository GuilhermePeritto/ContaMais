import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Microfrontend remoto: expõe o módulo de Relatórios para o shell.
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
      name: "reports",
      filename: "remoteEntry.js",
      dts: false,
      exposes: {
        "./ReportsApp": "./src/ReportsApp.tsx",
      },
      shared: {
        react: { singleton: true, requiredVersion: "^18.3.1" },
        "react-dom": { singleton: true, requiredVersion: "^18.3.1" },
      },
    }),
  ],
  server: { port: 5002, strictPort: true, cors: true },
  preview: { port: 5002, strictPort: true },
  build: { target: "esnext" },
});
