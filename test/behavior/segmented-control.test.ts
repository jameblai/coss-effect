import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup, ToggleGroup } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { SegmentedControl, SegmentedControlItem } from "#ui/segmented-control"
import { mount, type Mounted } from "../support/mount.ts"

const periods = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "lifetime", label: "Lifetime" }
]

const BillingMessage = UiSchema.TaggedEnum({
  PickedPeriod: { value: Schema.String },
  ToggledStatus: { value: Schema.Array(Schema.String) }
})

const Billing = Html.component({
  name: "Billing",
  model: Schema.Struct({ period: Schema.String, status: Schema.Array(Schema.String) }),
  message: BillingMessage
}).make({
  init: () => ({ period: "monthly", status: ["open"] }),
  update: {
    PickedPeriod: ($, { value }) => $.evolve({ period: value }),
    ToggledStatus: ($, { value }) => $.evolve({ status: value })
  },
  view: (h, model) =>
    h.div.children(
      RadioGroup(h, {
        props: { value: model.period, items: periods.map(({ value }) => ({ value })) },
        onEmit: { Picked: ({ value }) => BillingMessage.PickedPeriod({ value }) },
        view: (radioGroup) =>
          SegmentedControl(h, { element: radioGroup.root(h.div).attr("aria-label", "Billing period") }).children(
            periods.map(({ label, value }) =>
              SegmentedControlItem(h, { element: radioGroup.radio({ element: h.button, value }) }).children(label)
            )
          )
      }),
      ToggleGroup(h, {
        props: { value: model.status, items: [{ value: "open" }, { value: "closed" }] },
        onEmit: ({ value }) => BillingMessage.ToggledStatus({ value }),
        view: (toggleGroup) =>
          SegmentedControl(h, { element: toggleGroup.root(h.div).attr("aria-label", "Status"), size: "sm" }).children(
            ["open", "closed"].map((value) =>
              SegmentedControlItem(h, { element: toggleGroup.item({ element: h.button, value }), size: "sm" })
                .children(value)
            )
          )
      })
    )
})

describe("segmented-control", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const controls = () => Array.from(document.querySelectorAll<HTMLElement>("[data-slot=segmented-control]"))
  const indicatorOf = (control: HTMLElement) =>
    control.querySelector<HTMLElement>(":scope > [data-slot=segmented-control-indicator]")!
  const item = (control: HTMLElement, text: string) =>
    Array.from(control.querySelectorAll<HTMLElement>("[data-slot=segmented-control-item]")).find((element) =>
      element.textContent === text
    )!

  // The indicator sits over the item: same box, give or take subpixel rounding.
  const expectOver = (indicator: HTMLElement, target: HTMLElement) => {
    const a = indicator.getBoundingClientRect()
    const b = target.getBoundingClientRect()
    expect(a.width).toBeGreaterThan(0)
    expect(Math.abs(a.left - b.left)).toBeLessThan(1)
    expect(Math.abs(a.top - b.top)).toBeLessThan(1)
    expect(Math.abs(a.width - b.width)).toBeLessThan(1)
    expect(Math.abs(a.height - b.height)).toBeLessThan(1)
  }

  const transitions = (indicator: HTMLElement) =>
    Promise.all(indicator.getAnimations().map((animation) => animation.finished))

  it("moves the pill to the radio that is clicked or reached with the arrow keys", async () => {
    mounted = await mount(Billing)
    const control = controls()[0]!
    const indicator = indicatorOf(control)
    expect(indicator.hidden).toBe(false)
    expectOver(indicator, item(control, "Monthly"))

    await userEvent.click(item(control, "Yearly"))
    await mounted.settle()
    expect(item(control, "Yearly").getAttribute("aria-checked")).toBe("true")
    expect(indicator.hidden).toBe(false)
    await transitions(indicator)
    expectOver(indicator, item(control, "Yearly"))

    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    expect(document.activeElement).toBe(item(control, "Lifetime"))
    expect(item(control, "Lifetime").hasAttribute("data-checked")).toBe(true)
    await transitions(indicator)
    expectOver(indicator, item(control, "Lifetime"))
  })

  it("slides the pill between the items, and doesn't grow it from nothing when it appears", async () => {
    mounted = await mount(Billing, {}, { motion: true })
    const control = controls()[0]!
    const indicator = indicatorOf(control)
    // It is over the active item from the start, at rest.
    expect(indicator.getAnimations()).toEqual([])
    expectOver(indicator, item(control, "Monthly"))

    const ran: Array<string> = []
    indicator.addEventListener("transitionrun", (event) => ran.push(event.propertyName))
    /** Clicks an item and samples the pill's left edge each frame until it rests over it. */
    const slideTo = async (target: HTMLElement): Promise<void> => {
      const from = indicator.getBoundingClientRect().left
      const to = target.getBoundingClientRect().left
      ran.length = 0
      const lefts: Array<number> = []
      target.click()
      for (let frame = 0; frame < 120; frame++) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        const left = indicator.getBoundingClientRect().left
        lefts.push(left)
        if (Math.abs(left - to) < 0.5 && indicator.getAnimations().length === 0) break
      }
      const between = lefts.filter((left) => left > Math.min(from, to) + 1 && left < Math.max(from, to) - 1)
      expect(between.length).toBeGreaterThan(1)
      expect(ran).toContain("translate")
      expectOver(indicator, target)
    }
    await slideTo(item(control, "Lifetime"))
    await slideTo(item(control, "Monthly"))
  })

  it("hides the pill when a toggle group is cleared, and shows it again when pressed", async () => {
    mounted = await mount(Billing)
    const control = controls()[1]!
    const indicator = indicatorOf(control)
    expectOver(indicator, item(control, "open"))

    await userEvent.click(item(control, "open"))
    await mounted.settle()
    expect(item(control, "open").hasAttribute("data-pressed")).toBe(false)
    expect(indicator.hidden).toBe(true)

    await userEvent.click(item(control, "closed"))
    await mounted.settle()
    expect(indicator.hidden).toBe(false)
    await transitions(indicator)
    expectOver(indicator, item(control, "closed"))
    // While the pill shows, the active item draws no pill of its own.
    expect(getComputedStyle(item(control, "closed")).backgroundColor).toBe("rgba(0, 0, 0, 0)")
  })

  it("appears over the item in place, without growing or sliding there", async () => {
    mounted = await mount(Billing, {}, { motion: true })
    const control = controls()[1]!
    const indicator = indicatorOf(control)
    await userEvent.click(item(control, "open"))
    await expect.poll(() => indicator.hidden).toBe(true)

    item(control, "closed").click()
    // The first frame that draws the pill draws it whole.
    for (let frame = 0; indicator.hidden && frame < 60; frame++) {
      await new Promise((resolve) => requestAnimationFrame(resolve))
    }
    expect(indicator.getAnimations()).toEqual([])
    expectOver(indicator, item(control, "closed"))
  })
})
