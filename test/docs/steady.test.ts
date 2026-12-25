import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { findPage, isLoaded } from "../../docs/src/lib/pages.ts"
import { passFrames, recordFrames } from "../support/frames.ts"
import { leave, visit } from "./visit.ts"

afterEach(async () => {
  vi.restoreAllMocks()
  await leave()
})

const heading = () => document.querySelector("h1")?.textContent
const button = (name: string) => page.getByRole("button", { exact: true, name }).first()
const tab = (name: string) => page.getByRole("tab", { exact: true, name }).first()
const pageTop = (element: Element) => Math.round(element.getBoundingClientRect().top + scrollY)

/** Clicks, and gives what `read` found in each frame from before the click until everything is at rest. */
const framesOf = async <A>(read: () => A, click: () => Promise<void>): Promise<ReadonlyArray<A>> => {
  const frames = recordFrames(read)
  await passFrames(2)
  await click()
  await passFrames(30)
  return frames.stop()
}

describe("one click is one change", () => {
  const rootOf = (name: string) => tab(name).element().closest("[data-slot=tabs]")!
  /** The panels of a tab list that are on screen, its pills that are drawn, and where the text after it starts. */
  const read = (root: Element, after: Element) => () => ({
    panels: Array.from(root.querySelectorAll("[data-slot=tabs-content]"))
      .filter((panel) => panel.closest("[data-slot=tabs]") === root && panel.checkVisibility()).length,
    picked: Array.from(root.querySelectorAll("[data-slot=tabs-list]")).every((list) => {
      const indicator = list.querySelector("[data-slot=tab-indicator]")!
      const pill = indicator.checkVisibility()
        ? getComputedStyle(indicator)
        : getComputedStyle(list.querySelector("[data-active]")!, "::before")
      return pill.content !== "none" && pill.backgroundColor !== "rgba(0, 0, 0, 0)"
    }),
    top: pageTop(after)
  })

  it.each([
    ["Manual", "/docs/components/select"],
    ["Command", "/docs/components/select"],
    ["bun", "/docs/get-started"]
  ])("the tab %s of %s", async (name, path) => {
    await visit(path)
    if (name === "Command") await tab("Manual").click()
    await passFrames(5)
    const root = rootOf(name)
    const headings = Array.from(document.querySelectorAll("h2"))
    const after = headings.find((found) => root.compareDocumentPosition(found) & Node.DOCUMENT_POSITION_FOLLOWING)!
    const above = headings.findLast((found) => root.compareDocumentPosition(found) & Node.DOCUMENT_POSITION_PRECEDING)!
    const aboveTop = pageTop(above)
    const height = root.getBoundingClientRect().height
    const frames = await framesOf(read(root, after), () => tab(name).click())
    // What follows moves once, by the difference in height, and what stands above stays.
    expect(frames.map(({ panels, picked }) => ({ panels, picked }))).toEqual(
      frames.map(() => ({ panels: 1, picked: true }))
    )
    expect(new Set(frames.map(({ top }) => top)).size).toBeLessThanOrEqual(2)
    expect(frames.at(-1)!.top - frames[0]!.top).toBeCloseTo(root.getBoundingClientRect().height - height, -0.5)
    expect(pageTop(above)).toBe(aboveTop)
  })

  it("the tabs of an example, which leave the page around it where it is", async () => {
    await visit("/docs/components/select")
    const after = document.querySelector("h2")!
    const frame = document.querySelector("[data-tab]")!
    const shown = () => ({
      panels: Array.from(frame.children).filter((child) => child.checkVisibility({ visibilityProperty: true })).length,
      top: pageTop(after)
    })
    const top = pageTop(after)
    expect(await framesOf(shown, () => tab("Code").click())).toEqual([{ panels: 1, top }])
    expect(await framesOf(shown, () => tab("Preview").click())).toEqual([{ panels: 1, top }])
  })

  it("draws the pill of tabs that aren't measured yet, as in the static HTML", async () => {
    await visit("/docs/components/select")
    const root = rootOf("Manual")
    root.querySelector<HTMLElement>("[data-slot=tab-indicator]")!.hidden = true
    expect(read(root, document.querySelector("h2")!)().picked).toBe(true)
  })

  it("a source that is expanded and collapsed", async () => {
    await visit("/docs/components/select")
    await tab("Manual").click()
    const height = () =>
      Math.round(document.querySelector("[data-slot=collapsible-panel]")!.getBoundingClientRect().height)
    expect(height()).toBe(256)
    const opened = await framesOf(height, () => button("Expand").click())
    expect(opened).toEqual([256, height()])
    expect(await framesOf(height, () => button("Collapse").click())).toEqual([opened[1], 256])
  })
})

describe("a link to another page", () => {
  const link = (slug: string) =>
    document.querySelector<HTMLElement>(`[data-slot=sidebar] a[href='/docs/components/${slug}']`)!
  const screen = () => ({ heading: heading(), scroll: Math.round(scrollY) })

  // No other test visits these: the code of a page stays loaded once it was.
  it("keeps the page on screen until the other can be drawn, at its top", async () => {
    await visit("/docs/components/kbd")
    scrollTo(0, 300)
    const frames = recordFrames(() => ({
      ...screen(),
      sidebar: document.querySelector("[data-slot=sidebar]")!.getBoundingClientRect().top
    }))
    await passFrames(2)
    // Straight from the click, before pointing at the link could load anything.
    link("separator").click()
    await expect.poll(heading, { timeout: 10_000 }).toBe("Separator")
    await passFrames(10)
    const sidebar = document.querySelector("[data-slot=sidebar]")!.getBoundingClientRect().top
    expect(frames.stop()).toEqual([
      { heading: "Kbd", scroll: 300, sidebar },
      { heading: "Separator", scroll: 0, sidebar }
    ])
    // Back is as direct, and returns to where the reader was.
    const back = await framesOf(screen, async () => history.back())
    expect(back).toEqual([{ heading: "Separator", scroll: 0 }, { heading: "Kbd", scroll: 300 }])
  })

  it("draws a long page at its full height from its first frame", async () => {
    await findPage("/docs/components/select")!.preload()
    await visit("/docs/components/kbd")
    // A browser can paint a click before the tasks that follow it. Here they are always too late.
    vi.spyOn(
      (globalThis as unknown as { scheduler: { postTask: (task: () => void) => Promise<unknown> } }).scheduler,
      "postTask"
    )
      .mockImplementation((task) => new Promise((resolve) => setTimeout(() => resolve(task()), 100)))
    const read = () => ({ heading: heading(), height: document.documentElement.scrollHeight })
    const before = read()
    const frames = await framesOf(read, async () => {
      // As a mouse that comes in and clicks: from a task, with work for the hover still waiting for one.
      await new Promise((resolve) => setTimeout(resolve))
      const over = { bubbles: true, pointerType: "mouse" }
      link("select").dispatchEvent(new PointerEvent("pointermove", over))
      link("select").dispatchEvent(new PointerEvent("pointerover", over))
      link("select").click()
    })
    expect(frames).toEqual([before, read()])
    expect(read().heading).toBe("Select")
  })

  it("loads the other page when it is pointed at", async () => {
    await visit("/docs/components/kbd")
    expect(isLoaded("/docs/components/fieldset")).toBe(false)
    await userEvent.hover(link("fieldset"))
    await expect.poll(() => isLoaded("/docs/components/fieldset"), { timeout: 10_000 }).toBe(true)
    expect(heading()).toBe("Kbd")
  })
  it("loads the first match of the search as the reader types", async () => {
    await visit("/docs/components/kbd")
    expect(isLoaded("/docs/components/meter")).toBe(false)
    await userEvent.keyboard("{ControlOrMeta>}k{/ControlOrMeta}")
    await expect.poll(() => document.activeElement?.getAttribute("placeholder")).toBe("Search documentation…")
    await userEvent.keyboard("meter")
    await expect.poll(() => isLoaded("/docs/components/meter"), { timeout: 10_000 }).toBe(true)
    expect(heading()).toBe("Kbd")
  })
})
