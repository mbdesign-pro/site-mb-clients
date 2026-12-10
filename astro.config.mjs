// Пример подключения шрифтов (DESIGN-SYSTEM.md §5.3).
// Скопируйте блок `fonts` в свой astro.config.mjs. `site` и остальные настройки оставьте свои.
// Оба шрифта лежат в src/assets/fonts: сборке не нужен доступ к внешним сервисам.
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  vite: { plugins: [tailwindcss()] },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Medeo Serif",
      cssVariable: "--ff-display",
      fallbacks: ["Georgia", "Times New Roman", "serif"],
      options: {
        variants: [{ src: ["./src/assets/fonts/MedeoSerif-Regular.woff2"], weight: 400, style: "normal", display: "swap" }],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Golos Text",
      cssVariable: "--ff-text",
      fallbacks: ["Arial", "system-ui", "sans-serif"],
      options: {
        variants: [
          { src: ["./src/assets/fonts/GolosText-Regular.woff2"], weight: 400, style: "normal", display: "swap" },
          { src: ["./src/assets/fonts/GolosText-Medium.woff2"], weight: 500, style: "normal", display: "swap" },
        ],
      },
    },
  ],
});
