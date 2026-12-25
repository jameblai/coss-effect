/**
 * Sets a page of the docs beside coss's own, light and dark, at 1440 and 390
 * pixels wide: `pnpm docs:look button`. It prints each heading and each
 * example's frame that differs, and writes the two pages side by side, ours on
 * the right, to `__shots__/pages/<slug>-<theme>-<width>-<section>.png`. The
 * examples themselves are left out: `test/docs/particles.test.tsx` compares
 * them pixel by pixel.
 */
import { mkdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"
import { createServer } from "vite"

const [slug] = process.argv.slice(2)
if (slug === undefined) throw new Error("Name a component page: pnpm docs:look button")
const shots = fileURLToPath(new URL("../__shots__/pages", import.meta.url))
mkdirSync(shots, { recursive: true })

/** Runs in the page: what it draws, and where its sections are. */
const measure = () => {
  const main = document.querySelector("[data-slot=docs]")
  const size = (element) => {
    const { height, width } = element.getBoundingClientRect()
    return `${Math.round(width)}×${Math.round(height)}`
  }
  // One build writes a colour as `lab()`, another as `oklch()`: what it paints is the same.
  const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })
  const paint = (color) => {
    canvas.clearRect(0, 0, 1, 1)
    canvas.fillStyle = color
    canvas.fillRect(0, 0, 1, 1)
    return `rgba(${canvas.getImageData(0, 0, 1, 1).data.join()})`
  }
  const look = (element) => {
    const { backgroundColor, borderColor, color, fontSize, fontWeight } = getComputedStyle(element)
    return [fontSize, fontWeight, ...[color, backgroundColor, borderColor].map(paint)].join(" ")
  }
  const headings = [...main.querySelectorAll("h1, h2, h3, h4")]
    .filter((heading) => heading.closest("[data-slot=preview]") === null)
  const { width, x } = main.querySelector("h1").parentElement.getBoundingClientRect()
  const tops = [0, ...headings.filter(({ tagName }) => tagName === "H2").map((heading) =>
    heading.getBoundingClientRect().top + scrollY - 24)]
  return {
    headings: headings.map((heading) => `${heading.tagName} ${heading.textContent}: ${look(heading)}`),
    previews: [...main.querySelectorAll("[data-slot=preview]")].map((preview, index) =>
      `example ${index + 1}: ${size(preview)} in ${size(preview.parentElement)}, ${look(preview.closest("[data-tab]"))}`),
    sections: tops.map((top, index) => ({
      name: index === 0 ? "top" : headings.filter(({ tagName }) => tagName === "H2")[index - 1].textContent,
      clip: {
        x: Math.max(0, x - 16),
        y: top,
        width: width + 32,
        height: (tops[index + 1] ?? document.documentElement.scrollHeight) - top
      }
    }))
  }
}

const server = await createServer({
  configFile: fileURLToPath(new URL("../docs/vite.config.ts", import.meta.url)),
  logLevel: "error",
  root: fileURLToPath(new URL("../docs", import.meta.url)),
  server: { hmr: false, port: 5300 }
})
await server.listen()
const browser = await chromium.launch()
try {
  const sites = [
    `https://coss.com/ui/docs/components/${slug}`,
    `${server.resolvedUrls.local[0]}docs/components/${slug}`
  ]
  for (const theme of ["light", "dark"]) {
    for (const width of [1440, 390]) {
      const pages = []
      for (const url of sites) {
        const context = await browser.newContext({ colorScheme: theme, viewport: { height: 900, width } })
        await context.addInitScript((theme) => localStorage.setItem("theme", theme), theme)
        const page = await context.newPage()
        await page.goto(url)
        await page.locator("[data-slot=preview] > *").first().waitFor()
        await page.evaluate(() => document.fonts.ready)
        pages.push({ page, ...(await page.evaluate(measure)) })
      }
      const [coss, ours] = pages
      console.log(`\n${slug}, ${theme}, ${width} pixels wide`)
      for (const kind of ["headings", "previews"]) {
        for (const line of coss[kind].filter((line) => !ours[kind].includes(line))) console.log(`  only coss: ${line}`)
        for (const line of ours[kind].filter((line) => !coss[kind].includes(line))) console.log(`  only ours: ${line}`)
      }
      for (const { name } of coss.sections.filter(({ name }) => name !== "Examples")) {
        const pictures = []
        for (const { page, sections } of pages) {
          const section = sections.find((section) => section.name === name)
          if (section === undefined) continue
          const picture = await page.screenshot({ clip: section.clip, fullPage: true })
          pictures.push(`<img src="data:image/png;base64,${picture.toString("base64")}">`)
        }
        const sheet = await browser.newPage({ viewport: { height: 100, width: width === 390 ? 800 : 1640 } })
        await sheet.setContent(`<body style="margin:0;display:flex;gap:20px;align-items:start;background:#f0f">${pictures.join("")}`)
        await sheet.screenshot({ fullPage: true, path: `${shots}/${slug}-${theme}-${width}-${name.replaceAll(" ", "-")}.png` })
        await sheet.close()
      }
      for (const { page } of pages) await page.context().close()
    }
  }
  console.log(`\nThe pages side by side are in ${shots}`)
} finally {
  await browser.close()
  await server.close()
}
