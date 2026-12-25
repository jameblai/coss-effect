import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"
import { preloadFonts } from "./plugin/fonts.ts"
import { docsContent } from "./plugin/index.ts"
import { prerender } from "./plugin/prerender.ts"

export default defineConfig({
  plugins: [tailwindcss(), docsContent(), preloadFonts(), prerender()],
  build: { target: "es2023" }
})
