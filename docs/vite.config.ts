import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"
import { docsContent } from "./plugin/index.ts"
import { prerender } from "./plugin/prerender.ts"

export default defineConfig({
  plugins: [tailwindcss(), docsContent(), prerender()],
  build: { target: "es2023" }
})
