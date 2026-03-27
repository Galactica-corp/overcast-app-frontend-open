import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react(), svgr(), nodePolyfills()],
  resolve: {
    alias: {
      shared: path.resolve(__dirname, "./src/shared"),
      entities: path.resolve(__dirname, "./src/entities"),
      features: path.resolve(__dirname, "./src/features"),
      widgets: path.resolve(__dirname, "./src/widgets"),
      pages: path.resolve(__dirname, "./src/pages"),
      app: path.resolve(__dirname, "./src/app"),
    },
  },
});
