/**
 * Every string the design's source files contain (class lists, `data-slot`
 * names, attribute values) must appear verbatim in the port of the same name.
 * The Chromium parity tests compare what a case renders; this covers the
 * branches no case reaches. A string a port legitimately spells another way
 * is listed in `elsewhere`, with the reason.
 */
import { describe, expect, it } from "vitest"

const reference = import.meta.glob<string>("../../node_modules/@coss/ui/src/components/*.tsx", {
  eager: true,
  import: "default",
  query: "?raw"
})
const ports = import.meta.glob<string>("../../src/{ui,lib}/*.ts", { eager: true, import: "default", query: "?raw" })

const slugOf = (path: string): string => path.slice(path.lastIndexOf("/") + 1).replace(/\.tsx?$/, "")

/** The port of a component: its own file, and the `src/lib` files named after it. */
const portOf = (slug: string): string | undefined => {
  const own = Object.entries(ports).find(([path]) => path.endsWith(`/src/ui/${slug}.ts`))
  if (own === undefined) return undefined
  const helpers = Object.entries(ports).filter(([path]) => path.includes(`/src/lib/${slug}-`)).map(([, text]) => text)
  return [own[1], ...helpers].join("\n")
}

const literalsOf = (source: string): ReadonlyArray<string> => {
  const body = source.replace(/^import[\s\S]*?from\s+"[^"]*";?$/gm, "")
  const found = Array.from(body.matchAll(/"((?:[^"\\\n]|\\.)*)"/g), (match) => match[1]!)
  return Array.from(new Set(found.filter((literal) => literal.trim() !== "" && literal !== "use client")))
}

/** Strings of the design's source a port has no use for, and why. */
const elsewhere: Readonly<Record<string, ReadonlyArray<string>>> = {
  // A placement prop of the kit component, which the consumer passes.
  autocomplete: ["alignOffset"],
  combobox: ["alignOffset"],
  // The month caption's date format, which the port formats from its own locale table.
  calendar: ["LLL"],
  // A marker for the toast library's swipe handling, and a module path.
  composer: ["data-base-ui-swipe-ignore", "@coss/ui/lib/composer-editor"],
  // `typeof render === "function"`: an element option is never a function here.
  input: ["function"],
  // Read as a property of the element's attributes.
  label: ["data-slot"],
  // Messages of errors thrown by context hooks, which have no counterpart.
  "number-field": ["NumberFieldScrubArea must be used within a NumberField component for accessibility."],
  sidebar: ["useSidebar must be used within a SidebarProvider.", "max-md"],
  // The thumb alignment, which the port's own mount implements.
  slider: ["edge"]
}

describe("every string of the design's source is in its port", () => {
  const sources = Object.entries(reference).map(([path, text]) => [slugOf(path), text] as const)

  it("finds the design's components", () => {
    expect(sources.length).toBeGreaterThan(50)
  })

  for (const [slug, source] of sources) {
    it(slug, () => {
      const port = portOf(slug)
      expect(port, `src/ui/${slug}.ts`).toBeDefined()
      const missing = literalsOf(source).filter((literal) => !port!.includes(literal))
      expect(missing).toEqual(elsewhere[slug] ?? [])
    })
  }
})
