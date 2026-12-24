import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { mount, type Mounted } from "../support/mount.ts"

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "vite", label: "Vite" },
  { value: "astro", label: "Astro" }
]

const Message = UiSchema.TaggedEnum({
  PickedFramework: { value: Schema.String }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ framework: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ framework: "next" }),
  update: {
    PickedFramework: ($, { value }) => $.evolve({ framework: value })
  },
  view: (h, model) =>
    h.form.attr("id", "form").children(
      RadioGroup(h, {
        props: {
          value: model.framework,
          name: "framework",
          items: [{ value: "next" }, { value: "vite", disabled: true }, { value: "astro" }]
        },
        onEmit: { Picked: ({ value }) => Message.PickedFramework({ value }) },
        view: (radioGroup) =>
          RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
            frameworks.map((item) =>
              h.label.attr("id", item.value).children(Radio(h, radioGroup, { value: item.value }), " ", item.label)
            )
          )
      })
    )
})

/** An invalid group with nothing picked and its second radio disabled. */
const InvalidGroup = Html.component({
  name: "InvalidGroup",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    RadioGroup(h, {
      props: {
        value: null,
        invalid: true,
        items: frameworks.map(({ value }) => ({ value, disabled: value === "vite" }))
      },
      onEmit: { Picked: () => undefined },
      view: (radioGroup) =>
        RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
          frameworks.map((item) =>
            h.label.attr("id", item.value).children(Radio(h, radioGroup, { value: item.value }), " ", item.label)
          )
        )
    })
})

/** Resolves once an element's shadow starts to change over time. */
const shadowTransition = (element: HTMLElement): Promise<void> =>
  new Promise((resolve) => {
    element.addEventListener("transitionrun", (event) => {
      if (event.propertyName === "box-shadow" && event.pseudoElement === "") resolve()
    })
  })

describe("radio-group", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const radio = (value: string) => document.querySelector<HTMLElement>(`#${value} [data-slot=radio]`)!
  const dot = (value: string) => radio(value).querySelector<HTMLElement>("[data-slot=radio-indicator]")
  const submitted = () => new FormData(document.querySelector<HTMLFormElement>("#form")!).get("framework")

  it("picks from a click, its label and the arrow keys, skipping a disabled radio", async () => {
    mounted = await mount(Example)
    expect(radio("next").getAttribute("aria-checked")).toBe("true")
    expect(dot("next")!.getBoundingClientRect().width).toBeGreaterThan(10)
    expect(dot("astro")).toBeNull()
    expect(submitted()).toBe("next")

    await userEvent.click(radio("astro"))
    await mounted.settle()
    expect(radio("astro").getAttribute("aria-checked")).toBe("true")
    expect(radio("next").getAttribute("aria-checked")).toBe("false")
    expect(submitted()).toBe("astro")
    expect(dot("astro")!.checkVisibility()).toBe(true)
    // The dot of the radio that was picked is hidden at once.
    expect(dot("next")?.checkVisibility() ?? false).toBe(false)

    await userEvent.click(document.querySelector("#next")!, { position: { x: 40, y: 5 } })
    await mounted.settle()
    expect(radio("next").getAttribute("aria-checked")).toBe("true")

    radio("next").focus()
    await userEvent.keyboard("{ArrowDown}")
    await mounted.settle()
    expect(document.activeElement).toBe(radio("astro"))
    expect(radio("astro").getAttribute("aria-checked")).toBe("true")

    await userEvent.keyboard("{ArrowUp}")
    await mounted.settle()
    expect(document.activeElement).toBe(radio("next"))
    expect(radio("next").getAttribute("aria-checked")).toBe("true")

    // A disabled radio ignores clicks.
    await userEvent.click(radio("vite"), { force: true })
    await mounted.settle()
    expect(radio("vite").getAttribute("aria-checked")).toBe("false")

    // The radios are stacked.
    expect(radio("astro").getBoundingClientRect().top).toBeGreaterThan(radio("next").getBoundingClientRect().bottom)
  })

  it("looks invalid while its group is, unless disabled, and fades its ring in on focus", async () => {
    mounted = await mount(InvalidGroup, {}, { motion: true })
    const border = (value: string) => getComputedStyle(radio(value)).borderTopColor
    expect(border("next")).not.toBe(border("vite"))
    expect(border("next")).toBe(border("astro"))
    const started = shadowTransition(radio("next"))
    await userEvent.tab()
    expect(document.activeElement).toBe(radio("next"))
    await started
  })
})
