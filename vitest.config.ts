import tailwindcss from "@tailwindcss/vite"
import { playwright } from "@vitest/browser-playwright"
import { readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

// Every package the reference components import, so Vite prebundles them (several are CommonJS underneath).
const referenceRoot = fileURLToPath(new URL("./node_modules/@coss/ui/src", import.meta.url))
const referenceImports = Array.from(
  new Set(
    readdirSync(referenceRoot, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.tsx?$/.test(file))
      .flatMap((file) =>
        Array.from(
          readFileSync(`${referenceRoot}/${file}`, "utf8").matchAll(
            /from "((?:@base-ui|@daypicker|motion|lucide-react|class-variance-authority|clsx|tailwind-merge)[^"]*)"/g
          ),
          (match) => match[1]!
        )
      )
  )
)

export default defineConfig({
  plugins: [tailwindcss()],
  // The reference library is written for Next.js.
  define: { "process.env.NODE_ENV": JSON.stringify("test") },
  optimizeDeps: {
    // The reference library ships TypeScript sources: Vite transforms them, and prebundles what they import.
    exclude: ["@coss/ui"],
    include: [
      "effect",
      "effect/ui",
      "effect/ui/html",
      "effect/ui/kit",
      "tailwind-merge",
      "react",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "react-dom",
      "react-dom/client",
      ...referenceImports
    ]
  },
  test: {
    include: ["test/**/*.test.{ts,tsx}"],
    // The parity tests compare real layout and computed styles, so they run in a real browser.
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }],
      viewport: { width: 1280, height: 800 },
      screenshotFailures: false
    }
  }
})
