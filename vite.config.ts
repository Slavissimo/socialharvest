import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Pôvodná konfigurácia z Figma Make obsahovala pluginy, ktoré fungujú len v prostredí Make.
// Pre samostatné spustenie stačí React plugin a alias "@" na priečinok src.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
