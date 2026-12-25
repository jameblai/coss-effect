/**
 * Every string the design's source files contain (class lists, `data-slot`
 * names, attribute values) is in the port of the same name, so a class of a
 * branch no screenshot reaches isn't lost, and an update of the design shows
 * up as a list of strings.
 *
 * A port is free to spell a class another way where the kit's elements need
 * it. Each such string is recorded in `adapted/<slug>.json`, as
 * `{ "<the design's string>": "<what the port writes instead, and why>" }`.
 * A string a port has no use for at all is in `elsewhere` below.
 */
import { describe, expect, it } from "vitest"

const reference = import.meta.glob<string>("../../node_modules/@coss/ui/src/components/*.tsx", {
  eager: true,
  import: "default",
  query: "?raw"
})
const ports = import.meta.glob<string>("../../src/{ui,lib}/*.ts", { eager: true, import: "default", query: "?raw" })

const adaptedFiles = import.meta.glob<Record<string, string>>("./adapted/*.json", { eager: true, import: "default" })

const slugOf = (path: string): string => path.slice(path.lastIndexOf("/") + 1).replace(/\.(tsx?|json)$/, "")

/**
 * The port of a component: its own file, the `src/lib` files named after it,
 * and the ports whose parts it draws (`#ui/menu` for the context menu).
 */
const portOf = (slug: string): string | undefined => {
  const own = Object.entries(ports).find(([path]) => path.endsWith(`/src/ui/${slug}.ts`))
  if (own === undefined) return undefined
  const helpers = Object.entries(ports).filter(([path]) => path.includes(`/src/lib/${slug}-`)).map(([, text]) => text)
  const drawn = Array.from(own[1].matchAll(/from "#ui\/([a-z-]+)"/g), (match) => match[1]!)
  const others = Object.entries(ports).filter(([path]) => drawn.some((other) => path.endsWith(`/src/ui/${other}.ts`)))
  return [own[1], ...helpers, ...others.map(([, text]) => text)].join("\n")
}

const literalsOf = (source: string): ReadonlyArray<string> => {
  const body = source.replace(/^import[\s\S]*?from\s+"[^"]*";?$/gm, "")
  const found = Array.from(body.matchAll(/"((?:[^"\\\n]|\\.)*)"/g), (match) => match[1]!)
  return Array.from(new Set(found.filter((literal) => literal.trim() !== "" && literal !== "use client")))
}

/** The strings of `src/lib/icons.ts`, for a port that draws icons. Matched whole: `chevron-left` is no `left`. */
const iconLiterals = new Set(literalsOf(ports["../../src/lib/icons.ts"]!))

/** Strings of the design's source a port has no use for, and why. */
const elsewhere: Readonly<Record<string, ReadonlyArray<string>>> = {
  // A placement prop of the kit component, which the consumer passes.
  autocomplete: ["alignOffset"],
  combobox: ["alignOffset"],
  // The month caption's date format: the kit formats the caption.
  calendar: ["LLL"],
  // A marker for the toast library's swipe handling, and a module path.
  composer: ["data-base-ui-swipe-ignore", "@coss/ui/lib/composer-editor"],
  // `typeof render === "function"`: an element option is never a function here.
  input: ["function"],
  // Read as a property of the element's attributes.
  label: ["data-slot"],
  // Messages of errors thrown by context hooks, which have no counterpart.
  "number-field": ["NumberFieldScrubArea must be used within a NumberField component for accessibility."],
  // The same; a setter that also takes a function of the state before, which `update` reads here; and the event
  // `HtmlSubscription.shortcuts` listens for.
  sidebar: ["useSidebar must be used within a SidebarProvider.", "max-md", "function", "keydown"],
  // The name of the prop that changes a part's tag: `element` here.
  table: ["render"],
  // The thumb alignment: a prop of the design's slider that the port's classes stand for.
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
      const adapted = Object.entries(adaptedFiles).find(([path]) => path.endsWith(`/${slug}.json`))?.[1] ?? {}
      const drawsIcons = port!.includes(`from "#lib/icons"`)
      const missing = literalsOf(source).filter((literal) =>
        !port!.includes(literal) && !(drawsIcons && iconLiterals.has(literal))
      )
      // Each one is accounted for: none is lost, and none is recorded that the port still has.
      expect([...missing].sort()).toEqual([...(elsewhere[slug] ?? []), ...Object.keys(adapted)].sort())
    })
  }
})
