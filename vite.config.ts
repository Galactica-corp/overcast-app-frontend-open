import { sentryVitePlugin } from "@sentry/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig } from "vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import svgr from "vite-plugin-svgr";

import { SENTRY_APPLICATION_KEY } from "./src/shared/sentry/constants";

const hasSentryUploadConfig = Boolean(
  process.env.SENTRY_AUTH_TOKEN &&
    process.env.SENTRY_ORG &&
    process.env.SENTRY_PROJECT
);

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    svgr(),
    nodePolyfills({ include: ["process"] }),
    visualizer({
      filename: "dist/stats.html",
      open: false,
      gzipSize: true,
      brotliSize: true,
    }),
    sentryVitePlugin({
      applicationKey: SENTRY_APPLICATION_KEY,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      release: {
        create: hasSentryUploadConfig,
        deploy: false,
        finalize: hasSentryUploadConfig,
        inject: true,
        setCommits: hasSentryUploadConfig
          ? {
              auto: true,
              ignoreEmpty: true,
              ignoreMissing: true,
            }
          : false,
      },
      silent: !hasSentryUploadConfig,
      sourcemaps: {
        disable: hasSentryUploadConfig ? false : true,
        filesToDeleteAfterUpload: hasSentryUploadConfig
          ? ["./dist/**/*.map"]
          : undefined,
      },
      telemetry: false,
    }),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    sourcemap: hasSentryUploadConfig ? "hidden" : false,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Split vendor code into separate chunks
          if (id.includes("node_modules")) {
            if (
              id.includes("react") ||
              id.includes("react-dom") ||
              id.includes("react-router")
            ) {
              return "react-vendor";
            }
            if (
              id.includes("@aztec/aztec.js") ||
              id.includes("@aztec/foundation")
            ) {
              return "aztec-core";
            }
            if (id.includes("@aztec/bb.js") || id.includes("barretenberg")) {
              return "crypto-vendor";
            }
            // Other node_modules go into vendor chunk
            return "vendor";
          }
        },
      },
    },
  },
});
