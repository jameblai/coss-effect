import tailwindcss from "@tailwindcss/vite"
import { playwright } from "@vitest/browser-playwright"
import { readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { build } from "vite"
import { defineConfig } from "vitest/config"
import type { BrowserCommand } from "vitest/node"
import { docsContent } from "./docs/plugin/index.ts"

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

/** Answers every photo of Unsplash that an example shows with a plain picture, one colour for each. */
const drawPhotos: BrowserCommand<[]> = ({ context }) =>
  context.route("https://images.unsplash.com/**", (route) => {
    const [, id = "0"] = /photo-(\d+)/.exec(route.request().url()) ?? []
    return route.fulfill({
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="hsl(${
        Number(id) % 360
      } 60% 60%)"/></svg>`,
      contentType: "image/svg+xml"
    })
  })

/** Builds the docs without writing them, and gives the shell of a page and the stylesheet. */
const buildDocs: BrowserCommand<[]> = async () => {
  const built = await build({
    build: { write: false },
    configFile: fileURLToPath(new URL("./docs/vite.config.ts", import.meta.url)),
    logLevel: "error",
    root: fileURLToPath(new URL("./docs", import.meta.url))
  })
  const files = [built].flat().flatMap((bundle) => "output" in bundle ? bundle.output : [])
  const textOf = (extension: string) =>
    files.flatMap((file) => file.type === "asset" && file.fileName.endsWith(extension) ? [String(file.source)] : [])
      .join("\n")
  return { css: textOf(".css"), html: textOf(".html") }
}

export default defineConfig({
  plugins: [tailwindcss(), docsContent()],
  resolve: {
    // What coss's examples in `reference/` import, by the names its docs app has for them.
    alias: [
      { find: /^@\/registry\/default\/ui\//, replacement: `${referenceRoot}/components/` },
      { find: /^@\/(?:registry\/default\/)?(hooks|lib)\//, replacement: `${referenceRoot}/$1/` },
      { find: /^@\//, replacement: fileURLToPath(new URL("./reference/apps/ui/", import.meta.url)) },
      { find: "next/link", replacement: fileURLToPath(new URL("./test/docs/next-link.tsx", import.meta.url)) }
    ]
  },
  // The reference library is written for Next.js.
  define: { "process.env.NODE_ENV": JSON.stringify("test") },
  optimizeDeps: {
    // The reference library ships TypeScript sources: Vite transforms them, and prebundles what they import.
    // `@remixicon/react` is only in examples of coss's that no page shows: it isn't installed.
    exclude: ["@coss/ui", "@remixicon/react"],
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
      "@tanstack/react-table",
      "date-fns",
      "zod",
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
      commands: { buildDocs, drawPhotos },
      screenshotFailures: false
    }
  }
})
