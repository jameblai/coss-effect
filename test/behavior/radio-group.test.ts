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

/** Three radios whose props come from the test. Nothing is picked at first. */
const Plans = Html.component({
  name: "Plans",
  props: Schema.Struct({
    readOnlyItem: Schema.optional(Schema.String),
    required: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({ plan: Schema.NullOr(Schema.String) }),
  message: UiSchema.TaggedEnum({ PickedPlan: { value: Schema.String } })
}).make({
  init: () => ({ plan: null }),
  update: { PickedPlan: ($, { value }) => $.evolve({ plan: value }) },
  view: (h, model) =>
    h.form.attr("id", "form").children(
      RadioGroup(h, {
        props: {
          value: model.plan,
          name: "framework",
          required: h.props.required,
          items: frameworks.map(({ value }) => ({ value, readOnly: value === h.props.readOnlyItem }))
        },
        onEmit: { Picked: ({ value }) => ({ _tag: "PickedPlan" as const, value }) },
        view: (radioGroup) =>
          RadioGroupRoot(h, radioGroup).attr("aria-label", "Plan").children(
            frameworks.map((item) =>
              h.label.attr("id", item.value).children(Radio(h, radioGroup, { value: item.value }), " ", item.label)
            )
          )
      }),
      h.button.attr("type", "submit").children("Save")
    )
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
    // The dot of the radio that was picked goes.
    await expect.poll(() => dot("next")).toBeNull()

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

  const picked = () => frameworks.map(({ value }) => value).filter((value) => radio(value).getAttribute("aria-checked") === "true")

  it("picks the focused radio with Space, not Enter, and wraps around with the arrow keys", async () => {
    mounted = await mount(Plans)
    await userEvent.tab()
    expect(document.activeElement).toBe(radio("next"))
    expect(picked()).toEqual([])
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(picked()).toEqual([])
    await userEvent.keyboard(" ")
    await mounted.settle()
    expect(picked()).toEqual(["next"])

    for (
      const [key, value] of [
        ["ArrowLeft", "astro"],
        ["ArrowRight", "next"],
        ["ArrowRight", "vite"],
        ["ArrowDown", "astro"],
        ["ArrowDown", "next"],
        ["ArrowUp", "astro"]
      ] as const
    ) {
      await userEvent.keyboard(`{${key}}`)
      await mounted.settle()
      expect(document.activeElement).toBe(radio(value))
      expect(picked()).toEqual([value])
    }
    // The group is one tab stop.
    await userEvent.tab()
    expect(document.activeElement!.textContent).toBe("Save")
  })

  it("focuses a read-only radio and leaves it as it is", async () => {
    mounted = await mount(Plans, { readOnlyItem: "vite" })
    await userEvent.click(radio("vite"))
    await mounted.settle()
    expect(picked()).toEqual([])
    expect(radio("vite").hasAttribute("data-readonly")).toBe(true)
    await userEvent.click(radio("next"))
    await mounted.settle()
    await userEvent.keyboard("{ArrowDown}")
    await mounted.settle()
    expect(document.activeElement).toBe(radio("vite"))
    expect(picked()).toEqual(["next"])
  })

  it("a required group with nothing picked blocks its form, and takes the focus", async () => {
    mounted = await mount(Plans, { required: true })
    const form = document.querySelector<HTMLFormElement>("#form")!
    let submits = 0
    form.addEventListener("submit", (event) => {
      event.preventDefault()
      submits++
    })
    await userEvent.click(form.querySelector("[type=submit]")!)
    await mounted.settle()
    expect(submits).toBe(0)
    await expect.poll(() => document.activeElement).toBe(radio("next"))

    await userEvent.keyboard(" ")
    await mounted.settle()
    await userEvent.click(form.querySelector("[type=submit]")!)
    expect(submits).toBe(1)
    expect(submitted()).toBe("next")
  })
})
