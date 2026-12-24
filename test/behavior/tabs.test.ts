import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { TabsList, TabsPanel, TabsRoot, TabsTab, type TabsVariant } from "#ui/tabs"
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

  it("selects a tab on click and moves the pill under it", async () => {
    mounted = await mount(Settings, { orientation: "horizontal", variant: "default" })
    expect(panel()?.textContent).toBe("Overview panel")
    expectUnder(tab("Overview"), "default")

    await userEvent.click(tab("Projects"))
    await mounted.settle()
    expect(tab("Projects").getAttribute("aria-selected")).toBe("true")
    expect(tab("Projects").hasAttribute("data-active")).toBe(true)
    expect(panel()?.textContent).toBe("Projects panel")
    expectUnder(tab("Projects"), "default")
    expect(getComputedStyle(tab("Projects")).color).not.toBe(getComputedStyle(tab("Overview")).color)
  })

  it("moves focus with the arrow keys, activates with Enter, and never activates a disabled tab", async () => {
    mounted = await mount(Settings, { orientation: "horizontal", variant: "underline" })
    await userEvent.keyboard("{Tab}")
    expect(document.activeElement).toBe(tab("Overview"))

    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    expect(document.activeElement).toBe(tab("Projects"))
    expect(panel()?.textContent).toBe("Overview panel")

    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(panel()?.textContent).toBe("Projects panel")
    expectUnder(tab("Projects"), "underline")

    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    expect(document.activeElement).toBe(tab("Account"))
    expect(tab("Account").getAttribute("aria-disabled")).toBe("true")
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(panel()?.textContent).toBe("Projects panel")

    await userEvent.keyboard("{End}{ }")
    await mounted.settle()
    expect(panel()?.textContent).toBe("Settings panel")
    expectUnder(tab("Settings"), "underline")
  })

  it("lays a vertical list out beside its panel and moves with Up and Down", async () => {
    mounted = await mount(Settings, { orientation: "vertical", variant: "default" })
    const list = document.querySelector<HTMLElement>("[data-slot=tabs-list]")!
    expect(list.getBoundingClientRect().right).toBeLessThanOrEqual(panel()!.getBoundingClientRect().left)
    expect(tab("Projects").getBoundingClientRect().top).toBeGreaterThan(tab("Overview").getBoundingClientRect().top)

    await userEvent.click(tab("Overview"))
    await userEvent.keyboard("{ArrowDown}{Enter}")
    await mounted.settle()
    expect(panel()?.textContent).toBe("Projects panel")
    expectUnder(tab("Projects"), "default")
  })

  for (const variant of ["default", "underline"] as const) {
    it(`${variant}: the indicator slides from tab to tab and back`, async () => {
      mounted = await mount(Settings, { orientation: "horizontal", variant }, { motion: true })
      await vi.waitFor(() => {
        expect(indicator().getAnimations()).toHaveLength(0)
        expectUnder(tab("Overview"), variant)
      })
      const slide = async (from: string, to: string) => {
        const [start, end] = [tab(from), tab(to)].map((element) => element.getBoundingClientRect().left) as [number, number]
        const lefts: Array<number> = []
        const transitioned = new Set<string>()
        const onRun = (event: TransitionEvent) => transitioned.add(event.propertyName)
        indicator().addEventListener("transitionrun", onRun)
        let done = false
        const look = () => {
          if (done || !indicator()) return
          lefts.push(indicator().getBoundingClientRect().left)
          requestAnimationFrame(look)
        }
        look()
        await userEvent.click(tab(to))
        await vi.waitFor(() => {
          expect(indicator().getAnimations()).toHaveLength(0)
          expectUnder(tab(to), variant)
        }, { timeout: 3000 })
        done = true
        indicator().removeEventListener("transitionrun", onRun)
        expect(transitioned).toContain("translate")
        const [low, high] = [Math.min(start, end), Math.max(start, end)]
        expect(lefts.some((left) => left > low + 2 && left < high - 2)).toBe(true)
      }
      await slide("Overview", "Settings")
      await slide("Settings", "Overview")
    })
  }
})
