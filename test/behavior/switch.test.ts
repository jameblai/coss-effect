import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Switch } from "#ui/switch"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  ToggledMarketing: { checked: Schema.Boolean }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ marketing: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ marketing: false }),
  update: {
    ToggledMarketing: ($, { checked }) => $.evolve({ marketing: checked })
  },
  view: (h, model) =>
    h.form.attr("id", "form").children(
      h.label.attr("id", "label").children(
        Switch(h, {
          props: { checked: model.marketing, name: "marketing" },
          onToggle: ({ checked }) => Message.ToggledMarketing({ checked })
        }),
        "Marketing emails"
      ),
      h.label.children(Switch(h, { props: { checked: true, disabled: true } }).attr("aria-label", "Locked"))
    )
})

describe("switch", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const marketing = () => document.querySelector<HTMLElement>("#label [data-slot=switch]")!
  const thumb = () => marketing().querySelector<HTMLElement>("[data-slot=switch-thumb]")!
  const submitted = () => new FormData(document.querySelector<HTMLFormElement>("#form")!).get("marketing")

  it("toggles from a click, the label and Space, and moves its thumb across", async () => {
    mounted = await mount(Example)
    expect(marketing().getAttribute("aria-checked")).toBe("false")
    expect(marketing().getBoundingClientRect().width).toBeGreaterThan(20)
    const offLeft = thumb().getBoundingClientRect().left
    expect(submitted()).toBeNull()

    await userEvent.click(marketing())
    await mounted.settle()
    expect(marketing().getAttribute("aria-checked")).toBe("true")
    expect(marketing().hasAttribute("data-checked")).toBe(true)
    expect(submitted()).toBe("on")
    expect(thumb().getBoundingClientRect().left).toBeGreaterThan(offLeft + 5)

    await userEvent.click(document.querySelector("#label")!, { position: { x: 60, y: 5 } })
    await mounted.settle()
    expect(marketing().getAttribute("aria-checked")).toBe("false")

    marketing().focus()
    await userEvent.keyboard(" ")
    await mounted.settle()
    expect(marketing().getAttribute("aria-checked")).toBe("true")
  })

  it("slides its thumb across, there and back", async () => {
    mounted = await mount(Example, {}, { motion: true })
    const left = () => thumb().getBoundingClientRect().left
    const ran: Array<string> = []
    thumb().addEventListener("transitionrun", (event) => ran.push(event.propertyName))
    /** Toggles from the keyboard, which leaves the thumb unpressed, and samples the thumb's place each frame until it rests. */
    const slide = async (): Promise<Array<number>> => {
      const places = [left()]
      await userEvent.keyboard(" ")
      for (let frame = 0; frame < 120; frame++) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        places.push(left())
        if (left() !== places[0] && thumb().getAnimations().length === 0) break
      }
      return places
    }
    const between = (places: ReadonlyArray<number>) => {
      const [start, end] = [places[0]!, places.at(-1)!]
      return places.filter((place) => place > Math.min(start, end) + 0.5 && place < Math.max(start, end) - 0.5)
    }
    marketing().focus()

    const on = await slide()
    expect(on.at(-1)! - on[0]!).toBeCloseTo(12, 0)
    expect(between(on).length).toBeGreaterThan(1)

    const off = await slide()
    expect(off.at(-1)!).toBeCloseTo(on[0]!, 1)
    expect(between(off).length).toBeGreaterThan(1)
    expect(ran.filter((property) => property === "translate")).toHaveLength(2)
  })

  it("a disabled switch ignores clicks", async () => {
    mounted = await mount(Example)
    const locked = document.querySelector<HTMLButtonElement>("[aria-label=Locked]")!
    expect(locked.disabled).toBe(true)
    await userEvent.click(locked, { force: true })
    await mounted.settle()
    expect(locked.getAttribute("aria-checked")).toBe("true")
  })
})
