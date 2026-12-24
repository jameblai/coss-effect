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

const SectionsMessage = UiSchema.TaggedEnum({ ClickedSection: { current: Schema.String }, SubmittedForm: {} })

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
          SegmentedControl(h, { element: toggleGroup.root(h.div).attr("aria-label", "Status") }).children(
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

  const atRest = (indicator: HTMLElement) => expect.poll(() => indicator.getAnimations()).toEqual([])

  it("moves the pill to the radio that is clicked or reached with the arrow keys", async () => {
    mounted = await mount(Billing)
    const control = controls()[0]!
    const indicator = indicatorOf(control)
    expect(indicator.checkVisibility()).toBe(true)
    expectOver(indicator, item(control, "Monthly"))

    await userEvent.click(item(control, "Yearly"))
    await mounted.settle()
    expect(item(control, "Yearly").getAttribute("aria-checked")).toBe("true")
    expect(indicator.checkVisibility()).toBe(true)
    await atRest(indicator)
    expectOver(indicator, item(control, "Yearly"))

    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    expect(document.activeElement).toBe(item(control, "Lifetime"))
    expect(item(control, "Lifetime").hasAttribute("data-checked")).toBe(true)
    await atRest(indicator)
    expectOver(indicator, item(control, "Lifetime"))
  })

  it("slides the pill between the items, and doesn't grow it from nothing when it appears", async () => {
    mounted = await mount(Billing, {}, { motion: true })
    const control = controls()[0]!
    const indicator = indicatorOf(control)
    // It is over the active item from the start, at rest.
    expect(indicator.getAnimations()).toEqual([])
    expectOver(indicator, item(control, "Monthly"))

    /** Clicks an item, stops the pill's slide as it starts, looks at it on the way, and lets it go on to the item. */
    const slideTo = async (target: HTMLElement): Promise<void> => {
      const from = indicator.getBoundingClientRect().left
      const to = target.getBoundingClientRect().left
      const started = new Promise<CSSTransition>((resolve) => {
        const onRun = (event: TransitionEvent) => {
          if (event.propertyName !== "left") return
          indicator.removeEventListener("transitionrun", onRun)
          const slide = indicator.getAnimations().find((animation): animation is CSSTransition =>
            animation instanceof CSSTransition && animation.transitionProperty === "left"
          )!
          slide.pause()
          resolve(slide)
        }
        indicator.addEventListener("transitionrun", onRun)
      })
      await userEvent.click(target)
      const slide = await started
      expect(slide.effect!.getComputedTiming().duration).toBe(200)
      slide.currentTime = 0
      expect(indicator.getBoundingClientRect().left).toBeCloseTo(from, 1)
      slide.currentTime = 100
      expect(indicator.getBoundingClientRect().left).toBeGreaterThan(Math.min(from, to) + 1)
      expect(indicator.getBoundingClientRect().left).toBeLessThan(Math.max(from, to) - 1)
      slide.play()
      await atRest(indicator)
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
    expect(indicator.checkVisibility()).toBe(false)

    await userEvent.click(item(control, "closed"))
    await mounted.settle()
    expect(indicator.checkVisibility()).toBe(true)
    await atRest(indicator)
    expectOver(indicator, item(control, "closed"))
    // While the pill shows, the active item draws no pill of its own.
    expect(getComputedStyle(item(control, "closed")).backgroundColor).toBe("rgba(0, 0, 0, 0)")
  })

  it("appears over the item in place, without growing or sliding there", async () => {
    mounted = await mount(Billing, {}, { motion: true })
    const control = controls()[1]!
    const indicator = indicatorOf(control)
    await userEvent.click(item(control, "open"))
    await expect.poll(() => indicator.checkVisibility()).toBe(false)

    const ran: Array<string> = []
    indicator.addEventListener("transitionrun", (event) => ran.push(event.propertyName))
    await userEvent.click(item(control, "closed"))
    await expect.poll(() => indicator.checkVisibility()).toBe(true)
    expectOver(indicator, item(control, "closed"))
    await mounted.settle()
    expect(ran).toEqual([])
  })

  it("follows the current link of a nav, wrapped or not, and a plain item submits no form", async () => {
    const Sections = Html.component({
      name: "Sections",
      model: Schema.Struct({ current: Schema.String, submits: Schema.Number }),
      message: SectionsMessage
    }).make({
      init: () => ({ current: "a", submits: 0 }),
      update: {
        ClickedSection: ($, { current }) => $.evolve({ current }),
        SubmittedForm: ($) => $.evolve({ submits: (count) => count + 1 })
      },
      view: (h, model) =>
        h.form.on("submit", SectionsMessage.SubmittedForm(), { preventDefault: "always" }).children(
          SegmentedControl(h, { element: h.nav }).children(
            ["a", "b"].map((current) => {
              const item = SegmentedControlItem(h, {
                element: h.a
                  .attrs({ href: `#${current}`, "aria-current": model.current === current ? "page" : undefined })
                  .on("click", SectionsMessage.ClickedSection({ current }), { preventDefault: "always" })
              }).children(`Section ${current}`)
              return current === "b" ? h.div.class("contents").children(item) : item
            }),
            SegmentedControlItem(h).children("More")
          ),
          h.p.attr("id", "submits").children(String(model.submits))
        )
    })
    mounted = await mount(Sections)
    const control = controls()[0]!
    const indicator = indicatorOf(control)
    expectOver(indicator, item(control, "Section a"))
    await userEvent.click(item(control, "Section b"))
    await mounted.settle()
    expectOver(indicator, item(control, "Section b"))
    await userEvent.click(item(control, "More"))
    await mounted.settle()
    expect(document.querySelector("#submits")!.textContent).toBe("0")
  })
})
