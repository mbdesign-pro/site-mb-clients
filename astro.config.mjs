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
        variants: [
          {
            src: ["./src/assets/fonts/MedeoSerif-Regular.woff2"],
            weight: 400,
            style: "normal",
            display: "swap"
          }
        ]
      }
    },
    {
      provider: fontProviders.fontsource(),
      name: "Golos Text",
      cssVariable: "--ff-text",
      weights: ["400 500"],
      styles: ["normal"],
      subsets: ["cyrillic", "latin"],
      fallbacks: ["Arial", "system-ui", "sans-serif"]
    }
  ]
});
