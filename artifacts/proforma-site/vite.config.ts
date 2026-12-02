import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const rawPort = process.env.PORT;
const port = rawPort ? Number(rawPort) : 3000;

const basePath = process.env.BASE_PATH ?? "/";

// Scheduled blog posts: a post goes live once its date has arrived in Houston
// time. The date is fixed when the site is built, and a Netlify scheduled
// function (netlify/functions/publish-scheduled-posts.mjs) rebuilds the site
// the morning a post is due. Deploy previews and branch deploys show every
// post, so a scheduled post can be checked before it goes live.
// PUBLISH_DATE=YYYY-MM-DD overrides the date, e.g. to test locally.
const previewContexts = ["deploy-preview", "branch-deploy"];
const publishDate =
  process.env.PUBLISH_DATE ??
  (previewContexts.includes(process.env.CONTEXT ?? "")
    ? "9999-12-31"
    : new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date()));

export default defineConfig({
  base: basePath,
  define: {
    __PUBLISH_DATE__: JSON.stringify(publishDate),
  },
  plugins: [
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    manifest: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
