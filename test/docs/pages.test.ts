import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { groups, pages } from "../../docs/src/lib/pages.ts"
import { leave, visit } from "./visit.ts"

const markdownFiles = Object.keys(import.meta.glob("../../docs/content/**/*.md"))

const watchConsole = () => {
  const written: Array<string> = []
  for (const method of ["debug", "error", "info", "log", "warn"] as const) {
    vi.spyOn(console, method).mockImplementation((...args) => void written.push(`${method}: ${args.join(" ")}`))
  }
  return written
}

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
    // The links of an example lead nowhere, as in the design's own.
    for (const example of document.querySelectorAll("[data-slot=preview]")) example.remove()
    const targets = linksOf(document.querySelector("[data-slot=docs]")!).filter((href) => /^[/#]/.test(href))
    const broken: Array<string> = []
    for (const href of new Set(targets)) {
      const [targetPath, id] = href.split("#")
      const target = targetPath === "" ? path : targetPath
      const link = pages.find((page) => page.path === target)
      const headings = link === undefined ? [] : (await link.load()).page.headings
      if (link === undefined || (id !== undefined && !headings.some((heading) => heading.id === id))) broken.push(href)
    }
    expect(broken).toEqual([])
  })

  it("has one element for each id", async () => {
    await visit(path)
    const ids = Array.from(document.querySelectorAll("[id]"), ({ id }) => id)
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([])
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
