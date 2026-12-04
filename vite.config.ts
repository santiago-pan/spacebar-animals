import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "icons/apple-touch-icon.png"],
      manifest: {
        name: "Spacebar Game: first words for toddlers",
        short_name: "Spacebar Game",
        description:
          "A first-words game for toddlers: press any key or tap to see animals, fruit and objects and hear their names, in English or Spanish.",
        lang: "en",
        start_url: "/",
        display: "fullscreen",
        background_color: "#282c34",
        theme_color: "#282c34",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Pictures and the app itself are stored on install (about 1.3 MB),
        // so it opens offline. Voice clips (about 5 MB for both languages) are
        // stored as they are played; offline, a missing clip falls back to the
        // device's own voice.
        globPatterns: ["**/*.{js,css,html,ico,png,webp}"],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/audio/"),
            handler: "CacheFirst",
            options: {
              cacheName: "audio",
              expiration: { maxEntries: 600 },
            },
          },
          {
            urlPattern: ({ url }) =>
              url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com",
            handler: "StaleWhileRevalidate",
            options: { cacheName: "fonts" },
          },
        ],
      },
    }),
  ],
  // Keep CRA's output folder so `npm run deploy` (S3 sync of build/) is unchanged.
  build: { outDir: "build" },
  server: { port: 3000 },
});
