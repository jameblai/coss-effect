import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Meter } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { MeterLabel, MeterRoot, MeterValue } from "#ui/meter"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({ PressedMore: {} })

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ value: Schema.Number }),
  message: Message
}).make({
  init: () => ({ value: 20 }),
  update: { PressedMore: ($) => $.evolve({ value: (value) => value + 40 }) },
  view: (h, model) =>
    h.div.class("w-80").children(
      Meter(h, {
        key: "plain",
        props: { value: model.value },
        view: (meter) => MeterRoot(h, meter).attr("aria-label", "Plain")
      }),
      Meter(h, {
        key: "labelled",
        props: { value: model.value },
        view: (meter) =>
          MeterRoot(h, meter).children(MeterLabel(h, meter).children("Labelled"), MeterValue(h, meter))
      }),
      h.button.on("click", Message.PressedMore()).children("More")
    )
})

describe("meter", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const fill = () => document.querySelector<HTMLElement>("[data-slot=meter-indicator]")!

  it("draws the track and the fill itself only when it is given no children", async () => {
    mounted = await mount(Example)
    expect(document.querySelectorAll("[data-slot=meter-track]").length).toBe(1)
    expect(fill().getBoundingClientRect().width).toBe(64)
    expect(document.querySelector("[data-slot=meter-value]")!.textContent).toBe("20%")
  })

  it("runs its fill to a new value with a transition", async () => {
    mounted = await mount(Example, {}, { motion: true })
    const ran: Array<string> = []
    fill().addEventListener("transitionrun", (event) => ran.push(event.propertyName))
    await userEvent.click(document.querySelector("button")!)
    await expect.poll(() => ran).toEqual(["width"])
    await expect.poll(() => fill().getAnimations()).toEqual([])
    expect(fill().getBoundingClientRect().width).toBe(192)
  })
})
