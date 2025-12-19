import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // Inclui o seu logo.svg nos assets cacheados
      includeAssets: ["logo.svg", "apple-touch-icon.png", "masked-icon.svg"],
      manifest: {
        name: "CineMatch",
        short_name: "CineMatch",
        description: "Descubra filmes e séries para assistir.",
        theme_color: "#050505",
        background_color: "#050505",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
          // Adicionamos o SVG aqui também como opção vetorial
          {
            src: "logo.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "monochrome",
          },
        ],
      },
    }),
  ],
});
