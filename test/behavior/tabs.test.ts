import { TabsList, TabsPanel, TabsRoot, TabsTab, type TabsVariant } from "#ui/tabs"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { passFrames, recordFrames } from "../support/frames.ts"
import { mount, type Mounted } from "../support/mount.ts"

const sections = [
  { value: "overview", label: "Overview" },
  { value: "projects", label: "Projects" },
  { value: "account", label: "Account", disabled: true },
  { value: "settings", label: "Settings" }
]

const SettingsMessage = UiSchema.TaggedEnum({ SelectedSection: { value: Schema.String } })

const Settings = Html.component({
  name: "Settings",
  props: Schema.Struct({
    orientation: Schema.Literals(["horizontal", "vertical"]),
    variant: Schema.Literals(["default", "underline"])
  }),
  model: Schema.Struct({ section: Schema.String }),
  message: SettingsMessage
}).make({
  init: () => ({ section: "overview" }),
  update: {
    SelectedSection: ($, { value }) => $.evolve({ section: value })
  },
  view: (h, model) =>
    Tabs(h, {
      props: {
        value: model.section,
        orientation: h.props.orientation,
        tabs: sections.map(({ disabled, value }) => (disabled ? { value, disabled } : { value }))
      },
      onEmit: { Selected: ({ value }) => SettingsMessage.SelectedSection({ value }) },
      view: (tabs) =>
        TabsRoot(h, tabs).children(
          TabsList(h, tabs, { variant: h.props.variant }).children(
            sections.map(({ label, value }) => TabsTab(h, tabs, { value }).children(label))
          ),
          sections.map(({ label, value }) => TabsPanel(h, tabs, { value })?.children(`${label} panel`))
        )
    })
})

const ShelvesMessage = UiSchema.TaggedEnum({ SelectedShelf: { value: Schema.String } })

/** Two panels that take a while to draw: each holds many tabs of its own. */
const Shelves = Html.component({
  name: "Shelves",
  model: Schema.Struct({ shelf: Schema.String }),
  message: ShelvesMessage
}).make({
  init: () => ({ shelf: "first" }),
  update: { SelectedShelf: ($, { value }) => $.evolve({ shelf: value }) },
  view: (h, model) =>
    Tabs(h, {
      key: "shelves",
      props: { value: model.shelf, tabs: [{ value: "first" }, { value: "second" }] },
      onEmit: { Selected: ({ value }) => ShelvesMessage.SelectedShelf({ value }) },
      view: (shelves) =>
        TabsRoot(h, shelves).children(
          TabsList(h, shelves).children(
            TabsTab(h, shelves, { value: "first" }).children("First"),
            TabsTab(h, shelves, { value: "second" }).children("Second")
          ),
          ["first", "second"].map((shelf) =>
            TabsPanel(h, shelves, { class: "shelf", value: shelf })?.children(
              Array.from({ length: 60 }, (_, index) =>
                Tabs(h, {
                  key: `${shelf}-${index}`,
                  props: { value: "a", tabs: [{ value: "a" }, { value: "b" }] },
                  onEmit: { Selected: () => undefined },
                  view: (tabs) =>
                    TabsRoot(h, tabs).children(
                      TabsList(h, tabs).children(
                        TabsTab(h, tabs, { value: "a" }).children("A"),
                        TabsTab(h, tabs, { value: "b" }).children("B")
                      )
                    )
                }))
            )
          )
        )
    })
})

/** Waits for a condition, as long as a busy machine may need. */
const waitFor = (assertion: () => void) => vi.waitFor(assertion, { timeout: 5000 })

describe("tabs", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const tab = (label: string) =>
    Array.from(document.querySelectorAll<HTMLElement>("[data-slot=tabs-tab]")).find((element) =>
      element.textContent === label
    )!
  const panel = () => document.querySelector<HTMLElement>("[data-slot=tabs-content]")
  const indicator = () => document.querySelector<HTMLElement>("[data-slot=tab-indicator]")!

  const expectUnder = (target: HTMLElement, variant: TabsVariant) => {
    const a = indicator().getBoundingClientRect()
    const b = target.getBoundingClientRect()
    expect(indicator().hidden).toBe(false)
    expect(Math.abs(a.left - b.left)).toBeLessThan(1)
    expect(Math.abs(a.width - b.width)).toBeLessThan(1)
    if (variant === "default") {
      expect(Math.abs(a.top - b.top)).toBeLessThan(1)
      expect(Math.abs(a.height - b.height)).toBeLessThan(1)
    } else {
      expect(a.height).toBe(2)
    }
  }

  const shows = (label: string, variant: TabsVariant) =>
    waitFor(() => {
      expect(panel()?.textContent).toBe(`${label} panel`)
      expectUnder(tab(label), variant)
    })
  const focuses = (label: string) => waitFor(() => expect(document.activeElement).toBe(tab(label)))

  it("selects a tab on click and moves the pill under it", async () => {
    mounted = await mount(Settings, { orientation: "horizontal", variant: "default" })
    await shows("Overview", "default")

    await userEvent.click(tab("Projects"))
    await shows("Projects", "default")
    expect(tab("Projects").getAttribute("aria-selected")).toBe("true")
    expect(tab("Projects").hasAttribute("data-active")).toBe(true)
    expect(getComputedStyle(tab("Projects")).color).not.toBe(getComputedStyle(tab("Overview")).color)
  })

  it("moves focus with the arrow keys, activates with Enter, and never activates a disabled tab", async () => {
    mounted = await mount(Settings, { orientation: "horizontal", variant: "underline" })
    await userEvent.keyboard("{Tab}")
    expect(document.activeElement).toBe(tab("Overview"))

    await userEvent.keyboard("{ArrowRight}")
    await focuses("Projects")
    await mounted.settle()
    expect(panel()?.textContent).toBe("Overview panel")

    await userEvent.keyboard("{Enter}")
    await shows("Projects", "underline")

    await userEvent.keyboard("{ArrowRight}")
    await focuses("Account")
    expect(tab("Account").getAttribute("aria-disabled")).toBe("true")
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(panel()?.textContent).toBe("Projects panel")

    await userEvent.keyboard("{End}")
    await focuses("Settings")
    await userEvent.keyboard(" ")
    await shows("Settings", "underline")
  })

  it("lays a vertical list out beside its panel and moves with Up and Down", async () => {
    mounted = await mount(Settings, { orientation: "vertical", variant: "default" })
    const list = document.querySelector<HTMLElement>("[data-slot=tabs-list]")!
    expect(list.getBoundingClientRect().right).toBeLessThanOrEqual(panel()!.getBoundingClientRect().left)
    expect(tab("Projects").getBoundingClientRect().top).toBeGreaterThan(tab("Overview").getBoundingClientRect().top)

    await userEvent.click(tab("Overview"))
    await userEvent.keyboard("{ArrowDown}")
    await focuses("Projects")
    await userEvent.keyboard("{Enter}")
    await shows("Projects", "default")
  })

  for (const variant of ["default", "underline"] as const) {
    it(`${variant}: the indicator slides from tab to tab and back`, async () => {
      mounted = await mount(Settings, { orientation: "horizontal", variant }, { motion: true })
      await waitFor(() => {
        expect(indicator().getAnimations()).toHaveLength(0)
        expectUnder(tab("Overview"), variant)
      })
      const slide = async (from: string, to: string) => {
        const [start, end] = [tab(from), tab(to)].map((element) => element.getBoundingClientRect().left) as [
          number,
          number
        ]
        // Where the indicator is at the start, halfway and at the end of its slide, read as it starts.
        const slides: Array<ReadonlyArray<number>> = []
        const known = new WeakSet<Animation>()
        const observer = new MutationObserver(() => {
          for (const animation of indicator().getAnimations()) {
            if (
              !(animation instanceof CSSTransition) || animation.transitionProperty !== "translate" ||
              known.has(animation)
            ) {
              continue
            }
            known.add(animation)
            const duration = Number(animation.effect!.getComputedTiming().duration)
            slides.push([0, 0.5, 0.999].map((part) => {
              animation.currentTime = duration * part
              return indicator().getBoundingClientRect().left
            }))
          }
        })
        observer.observe(document.body, { attributes: true, childList: true, subtree: true })
        await userEvent.click(tab(to))
        await waitFor(() => {
          expect(indicator().getAnimations()).toHaveLength(0)
          expectUnder(tab(to), variant)
        })
        observer.disconnect()
        expect(slides).toHaveLength(1)
        const [first, middle, last] = slides[0]!
        expect(Math.abs(first! - start)).toBeLessThan(1)
        expect(middle).toBeGreaterThan(Math.min(start, end) + 10)
        expect(middle).toBeLessThan(Math.max(start, end) - 10)
        expect(Math.abs(last! - end)).toBeLessThan(1)
      }
      await slide("Overview", "Settings")
      await slide("Settings", "Overview")
    })
  }

  it("never shows two panels, however long the new one takes to draw", async () => {
    mounted = await mount(Shelves)
    const frames = recordFrames(() =>
      Array.from(document.querySelectorAll(".shelf")).filter((panel) => panel.checkVisibility()).length
    )
    for (const label of ["Second", "First", "Second"]) {
      await userEvent.click(tab(label))
      await passFrames(10)
    }
    expect(frames.stop()).toEqual([1])
  })
})
