/**
 * The docs' fonts, and the local ones that stand in until they load
 * (`docs/src/styles.css`): no line of a page moves when they do. A machine
 * checks the local fonts it has.
 */
import { afterEach, describe, expect, it } from "vitest"
import { commands, page } from "vitest/browser"
import { leave, visit } from "./visit.ts"

declare module "vitest/browser" {
  interface BrowserCommands {
    /** The shell of a page as `pnpm docs:build` writes it, and the stylesheet. In `vitest.config.ts`. */
    readonly buildDocs: () => Promise<{ readonly css: string; readonly html: string }>
  }
}

const root = document.documentElement
type Variable = "--font-mono" | "--font-sans"

/** The stand-ins of a variable that this machine has the font for. */
const standInsOf = async (variable: Variable): Promise<ReadonlyArray<string>> => {
  const [, ...families] = Array.from(
    getComputedStyle(root).getPropertyValue(variable).matchAll(/"([^"]+)"/g),
    ([, family]) => family!
  )
  const found: Array<string> = []
  for (const family of families) {
    const faces = Array.from(document.fonts).filter((face) => face.family.replaceAll("\"", "") === family)
    expect(faces.length, `${family} is declared`).toBeGreaterThan(0)
    const loaded = await Promise.allSettled(faces.map((face) => face.load()))
    if (loaded.every(({ status }) => status === "fulfilled")) found.push(family)
  }
  expect(found.length, `this machine has a font for ${variable}`).toBeGreaterThan(0)
  return found
}

/** What `read` gives in the docs' own fonts, and in each stand-in. */
const inEach = async <A>(variable: Variable, read: () => A) => {
  await Promise.all(
    ["400 16px", "500 16px", "600 16px", "700 16px"].map((font) => document.fonts.load(`${font} "Cal Sans"`))
  )
  await document.fonts.load("16px \"Paper Mono\"")
  const standIns = await standInsOf(variable)
  const real = read()
  return standIns.map((family) => {
    root.style.setProperty(variable, `"${family}"`)
    const standIn = read()
    root.style.removeProperty(variable)
    return { family, real, standIn }
  })
}

/** Where each element starts, and how high it is. */
const placesOf = (elements: Iterable<Element>) =>
  Array.from(elements, (element) => {
    const { height, top } = element.getBoundingClientRect()
    return `${element.textContent.slice(0, 40)}: ${Math.round(top)}, ${Math.round(height)} high`
  })

/** A title, a heading and paragraphs of the Introduction, each on more than one line on a phone. */
const passage = `
  <h1 class="font-bold font-heading text-3xl">The components of coss ui, for Effect UI, and the look they have</h1>
  <h2 class="mt-12 font-heading font-semibold text-2xl">Built on Effect UI's Kit, and for Humans and AI</h2>
  <p class="mt-6 leading-relaxed">Effect UI's kit is a set of components without a look: they hold the behaviour, and
    you draw the markup. We've taken them and given them coss ui's design, so they're ready to go, right out of the
    box.</p>
  <p class="mt-6 leading-relaxed">The kit handles the hard parts: ARIA, keyboard navigation, focus, and the placement of
    popups. A file of this library calls the kit's component, puts coss ui's classes on its parts, and leaves its
    behaviour alone.</p>
  <p class="mt-6 leading-relaxed"><strong class="font-medium">Parts are builders.</strong> A helper returns an element of
    Effect UI, so you chain attributes and children on it as on any other.</p>
`

afterEach(async () => {
  await leave()
  await page.viewport(1280, 800)
})

describe("the stand-ins of the fonts", () => {
  // The column of a page at 1440 and 1024 wide, and on a phone.
  it.each([768, 686, 358])("move no line of text in a column of %i pixels", async (width) => {
    const column = document.createElement("div")
    column.className = "font-sans"
    column.style.width = `${width}px`
    column.innerHTML = passage
    document.body.append(column)
    for (const { family, real, standIn } of await inEach("--font-sans", () => placesOf(column.children))) {
      expect(standIn, family).toEqual(real)
    }
  })

  it.each([1440, 1024, 390])("move no line of code on a page %i wide", async (width) => {
    await page.viewport(width, 900)
    await visit("/docs/styling")
    const lines = document.querySelectorAll("[data-slot=docs] [data-line]")
    expect(lines.length).toBeGreaterThan(0)
    for (const { family, real, standIn } of await inEach("--font-mono", () => placesOf(lines))) {
      expect(standIn, family).toEqual(real)
    }
  })

  it("are as wide as the font, in each weight", async () => {
    await visit("/docs")
    // A line as long as the column, at a size the pages set this weight in.
    const text = "The kit handles the hard parts: ARIA, keyboard navigation, focus, and the placement of popups."
    const widths = () =>
      ([[400, 16], [500, 14], [600, 18], [700, 30]] as const).map(([weight, size]) => {
        const line = document.createElement("span")
        line.textContent = text
        line.style.cssText = `position: absolute; white-space: nowrap; font: ${weight} ${size}px var(--font-sans)`
        document.body.append(line)
        const { width } = line.getBoundingClientRect()
        line.remove()
        return width
      })
    for (const { family, real, standIn } of await inEach("--font-sans", widths)) {
      standIn.forEach((width, index) => {
        expect(Math.abs(width / real[index]! - 1), `${family}, line ${index}`).toBeLessThan(0.025)
      })
    }
  })

  it("of the code are as wide as the font, to a part in a thousand", async () => {
    await visit("/docs/styling")
    const width = () => {
      const line = document.createElement("code")
      line.textContent = "0".repeat(100)
      line.style.cssText = "position: absolute; font-size: 13px"
      document.body.append(line)
      const box = line.getBoundingClientRect()
      line.remove()
      return box.width
    }
    for (const { family, real, standIn } of await inEach("--font-mono", width)) {
      expect(Math.abs(standIn / real - 1), family).toBeLessThan(0.001)
    }
  })
})

describe("the built page", () => {
  it("asks for the fonts in its head, at the stylesheet's addresses", async () => {
    const { css, html } = await commands.buildDocs()
    const preloads = html.split("</head>")[0]!.match(/<link rel="preload"[^>]*>/g) ?? []
    expect(preloads.length).toBe(2)
    for (const font of ["CalSansVF", "PaperMono-Regular"]) {
      const [address] = new RegExp(`/assets/${font}-[\\w-]{8}\\.woff2`).exec(css) ?? []
      expect(preloads).toContain(`<link rel="preload" as="font" type="font/woff2" href="${address}" crossorigin>`)
    }
  })

  // Firefox needs it, and the tests run in Chromium: this checks which faces it loads, not what Firefox draws.
  it("loads the stand-ins, and no font of the site, before its text", async () => {
    const { css, html } = await commands.buildDocs()
    const [, script] = /<body[^>]*>\s*<script>([^]*?)<\/script>\s*<div id="app">/.exec(html) ?? []
    const faces = Array.from(css.matchAll(/@font-face\s*\{([^}]*)\}/g), ([, face]) => face!)
    const loaded: Array<string> = []
    const fonts = faces.map((face) => ({
      family: /font-family:\s*([^;]+)/.exec(face)![1]!,
      load: () => {
        loaded.push(face)
        return Promise.reject(new Error("This machine has no such font"))
      }
    }))
    new Function("document", script!)({ fonts })
    expect(loaded.length).toBeGreaterThan(0)
    expect(loaded).toEqual(faces.filter((face) => face.includes("local(")))
  })
})
