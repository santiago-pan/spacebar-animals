import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { defineConfig, Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// Fills the <!--words:animal--> style placeholders in index.html and
// es/index.html with the picture names from src/images.json, so the text
// search engines read always matches what the game shows.
function wordLists(): Plugin {
  type Entry = { category: string; en: { name: string }; es: { name: string } };
  const images: Entry[] = JSON.parse(readFileSync("src/images.json", "utf8"));
  return {
    name: "word-lists",
    transformIndexHtml(html, ctx) {
      const lang = ctx.path.startsWith("/es/") ? "es" : "en";
      const locale = lang === "es" ? "es" : "en";
      return html.replace(/<!--words:(\w+)-->/g, (_, category: string) => {
        const names = [...new Set(images.filter((i) => i.category === category).map((i) => i[lang].name))];
        names.sort((a, b) => a.localeCompare(b, locale));
        const list = names.join(", ");
        return list.charAt(0).toUpperCase() + list.slice(1);
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    wordLists(),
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
        globIgnores: ["social/**"], // link-preview images, not needed by the app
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
  build: {
    outDir: "build",
    rollupOptions: { input: { main: "index.html", es: "es/index.html" } },
  },
  server: { port: 3000 },
});
