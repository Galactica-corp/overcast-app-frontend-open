import path from "path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react(), svgr()],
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
