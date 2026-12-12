import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cloudflare(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "ios.svg", "logo.png"],
      manifest: {
        name: "Himshikhar — Construction, Agreements & Nepali Tools",
        short_name: "Himshikhar",
        description:
          "Offline-first construction BOQ calculator, Nepali A4 agreements, land unit converter, EMI calculator, and Nepali A4 docs.",
        theme_color: "#9fe870",
        background_color: "#e8ebe6",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "ios.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
          {
            src: "logo.png",
            sizes: "any",
            type: "image/png",
            purpose: "any",
          },
        ],
      },
      workbox: {
        navigateFallbackDenylist: [/^\/api/],
        globPatterns: ["**/*.{js,css,html,woff2,svg,png,ico}"],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
