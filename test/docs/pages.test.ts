import { Option } from "effect"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { groups, pages } from "../../docs/src/lib/pages.ts"
import { AppRoute, pagePath } from "../../docs/src/routes.ts"
import { leave, visit } from "./visit.ts"

const markdownFiles = Object.keys(import.meta.glob("../../docs/content/**/*.md"))
const cossFiles = import.meta.glob<string>("../../reference/apps/ui/content/docs/**/*.mdx", {
  eager: true,
  import: "default",
  query: "?raw"
})
const particles = import.meta.glob<string>("../../docs/src/particles/*.ts", {
  eager: true,
  import: "default",
  query: "?raw"
})

const watchConsole = () => {
  const written: Array<string> = []
  for (const method of ["debug", "error", "info", "log", "warn"] as const) {
    vi.spyOn(console, method).mockImplementation((...args) => void written.push(`${method}: ${args.join(" ")}`))
  }
  return written
}

/** Whether an address of the site has a page, and the heading that is named after its `#`. */
const leadsSomewhere = async (href: string): Promise<boolean> => {
  const [target = "", id] = href.split("#")
  const route = AppRoute.parse(target)
  const link = Option.isSome(route) ? pages.find((page) => page.path === pagePath(route.value)) : undefined
  return link !== undefined && (id === undefined || (await link.load()).page.headings.some((found) => found.id === id))
}

/** The pages that the text of coss's page of the same address links to, by our addresses. */
const cossLinksOf = (path: string): ReadonlyArray<string> =>
  Object.entries(cossFiles)
    .filter(([file]) =>
      file.replace(/^.*\/content\/docs|\/\(root\)|(\/index)?\.mdx$/g, "") === path.replace("/docs", "")
    )
    .flatMap(([, text]) =>
      Array.from(text.replace(/^```.*?^```/gms, "").matchAll(/\]\(\/ui(\/docs[^)]*)\)/g), ([, href]) => href!)
    )

const linksOf = (root: ParentNode) =>
  Array.from(root.querySelectorAll<HTMLAnchorElement>("a[href]"), (link) => link.getAttribute("href")!)

afterEach(async () => {
  vi.restoreAllMocks()
  await leave()
})

describe("the navigation", () => {
  it("lists every page of the content folder once", async () => {
    expect(new Set(pages.map(({ path }) => path)).size).toBe(markdownFiles.length)
    await visit("/docs")
    const sidebar = document.querySelector("[data-slot=sidebar]")!
    expect(linksOf(sidebar)).toEqual(pages.map(({ path }) => path))
    expect(Array.from(sidebar.querySelectorAll("[data-slot=sidebar-group-label]"), (label) => label.textContent))
      .toEqual(groups.map(({ title }) => title))
  })

  it("links to the source of the site in a new tab", async () => {
    await visit("/docs")
    const link = document.querySelector<HTMLAnchorElement>("header a[href^='https://github.com/']")!
    expect(link.href).toBe("https://github.com/jameblai/coss-effect")
    expect(link.target).toBe("_blank")
    expect(link.textContent).toBe("GitHub")
  })
})

describe.each(pages)("$path", ({ load, path, title }) => {
  it("draws, with its title as the heading and nothing on the console", async () => {
    const written = watchConsole()
    const { page } = await load()
    await visit(path)
    expect(Array.from(document.querySelectorAll("h1"), (heading) => heading.textContent)).toEqual([title])
    expect(document.title).toBe(`${title} - coss-effect`)
    expect(document.querySelector("[aria-current=page][data-slot=sidebar-menu-button]")?.textContent).toBe(title)
    // Every example is drawn, and has something in it.
    const previews = Array.from(document.querySelectorAll("[data-slot=preview]"))
    expect(previews.length).toBe((JSON.stringify(page.document).match(/"ComponentPreview"/g) ?? []).length)
    for (const preview of previews) expect(preview.childElementCount).toBeGreaterThan(0)
    expect(written).toEqual([])
  })

  it("links only to pages and headings that exist", async () => {
    await visit(path)
    // An example that isn't open doesn't draw its links: they have a test of their own.
    for (const example of document.querySelectorAll("[data-slot=preview]")) example.remove()
    const targets = linksOf(document.querySelector("[data-slot=docs]")!).filter((href) => /^[/#]/.test(href))
    const broken: Array<string> = []
    for (const href of new Set(targets)) {
      if (!await leadsSomewhere(href.startsWith("#") ? path + href : href)) broken.push(href)
    }
    expect(broken).toEqual([])
  })

  it("links to each page that coss's links to", async () => {
    const { page } = await load()
    const missing: Array<string> = []
    for (const href of new Set(cossLinksOf(path))) {
      if (!page.markdown.includes(`](${href})`) && await leadsSomewhere(href)) missing.push(href)
    }
    expect(missing).toEqual([])
  })

  it("has one element for each id", async () => {
    await visit(path)
    const ids = Array.from(document.querySelectorAll("[id]"), ({ id }) => id)
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([])
  })
})

describe("the examples", () => {
  it("link only to pages that exist, or nowhere with a #", async () => {
    const broken: Array<string> = []
    for (const [file, source] of Object.entries(particles)) {
      for (const [, href] of source.matchAll(/\bhref"?[:,] "(\/[^"]*)"/g)) {
        if (!await leadsSomewhere(href!)) broken.push(`${file.replace(/^.*\//, "")}: ${href}`)
      }
    }
    expect(broken).toEqual([])
  })
})

describe("an address without a page", () => {
  it("says so, and leads back to the docs", async () => {
    await visit("/docs/components/nothing")
    expect(document.querySelector("h1")?.textContent).toBe("Page Not Found")
    await userEvent.click(document.querySelector<HTMLElement>("main a[href='/docs']")!)
    await expect.poll(() => document.querySelector("h1")?.textContent).toBe("Introduction")
    expect(location.pathname).toBe("/docs")
  })
})
