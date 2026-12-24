import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Checkbox } from "#ui/checkbox"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  ToggledTerms: { checked: Schema.Boolean },
  ToggledAll: { checked: Schema.Boolean }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ terms: Schema.Boolean, all: Schema.Boolean, mixed: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ terms: false, all: false, mixed: true }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ terms: checked }),
    // Storing the toggle clears the mixed state, as a caller of an indeterminate checkbox does.
    ToggledAll: ($, { checked }) => $.evolve({ all: checked, mixed: false })
  },
  view: (h, model) =>
    h.form.attr("id", "form").children(
      h.label.attr("id", "terms").children(
        Checkbox(h, {
          key: "terms",
          props: { checked: model.terms, name: "terms", value: "yes" },
          onToggle: ({ checked }) => Message.ToggledTerms({ checked })
        }),
        "Accept terms and conditions"
      ),
      h.label.attr("id", "all").children(
        Checkbox(h, {
          key: "all",
          props: { checked: model.all, indeterminate: model.mixed },
          onToggle: ({ checked }) => Message.ToggledAll({ checked })
        }),
        "Select all"
      ),
      h.label.children(
        Checkbox(h, {
          key: "locked",
          props: { checked: true, disabled: true },
          element: h.button.attr("aria-label", "Locked")
        })
      )
    )
})

/** Resolves once an element's shadow starts to change over time. */
const shadowTransition = (element: HTMLElement): Promise<void> =>
  new Promise((resolve) => {
    element.addEventListener("transitionrun", (event) => {
      if (event.propertyName === "box-shadow" && event.pseudoElement === "") resolve()
    })
  })

describe("checkbox", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const box = (label: string) => document.querySelector<HTMLElement>(`#${label} [data-slot=checkbox]`)!
  const indicator = (label: string) => box(label).querySelector<HTMLElement>("[data-slot=checkbox-indicator]")!
  const submitted = () => new FormData(document.querySelector<HTMLFormElement>("#form")!).get("terms")

  it("ticks and unticks from a click, its label and Space, showing the tick only while checked", async () => {
    mounted = await mount(Example)
    expect(box("terms").getAttribute("aria-checked")).toBe("false")
    expect(indicator("terms").checkVisibility()).toBe(false)
    expect(box("terms").getBoundingClientRect().width).toBeGreaterThan(10)
    expect(submitted()).toBeNull()

    await userEvent.click(box("terms"))
    await mounted.settle()
    expect(box("terms").getAttribute("aria-checked")).toBe("true")
    expect(indicator("terms").checkVisibility()).toBe(true)
    expect(indicator("terms").getBoundingClientRect().width).toBeGreaterThan(10)
    expect(indicator("terms").querySelector("path")!.getAttribute("d")).toBe("M5.252 12.7 10.2 18.63 18.748 5.37")
    expect(submitted()).toBe("yes")

    await userEvent.click(document.querySelector("#terms")!, { position: { x: 80, y: 5 } })
    await mounted.settle()
    expect(box("terms").getAttribute("aria-checked")).toBe("false")
    expect(indicator("terms").checkVisibility()).toBe(false)

    box("terms").focus()
    await userEvent.keyboard(" ")
    await mounted.settle()
    expect(box("terms").getAttribute("aria-checked")).toBe("true")
  })

  it("an indeterminate checkbox shows a dash until a click ticks it", async () => {
    mounted = await mount(Example)
    expect(box("all").getAttribute("aria-checked")).toBe("mixed")
    expect(indicator("all").querySelector("path")!.getAttribute("d")).toBe("M5.252 12h13.496")

    await userEvent.click(box("all"))
    await mounted.settle()
    expect(box("all").getAttribute("aria-checked")).toBe("true")
    expect(indicator("all").querySelector("path")!.getAttribute("d")).toBe("M5.252 12.7 10.2 18.63 18.748 5.37")
  })

  it("a disabled checkbox ignores clicks", async () => {
    mounted = await mount(Example)
    const locked = document.querySelector<HTMLButtonElement>("[aria-label=Locked]")!
    expect(locked.disabled).toBe(true)
    await userEvent.click(locked, { force: true })
    await mounted.settle()
    expect(locked.getAttribute("aria-checked")).toBe("true")
  })

  it("fades its ring in on focus", async () => {
    mounted = await mount(Example, {}, { motion: true })
    const started = shadowTransition(box("terms"))
    await userEvent.tab()
    expect(document.activeElement).toBe(box("terms"))
    await started
  })
})
