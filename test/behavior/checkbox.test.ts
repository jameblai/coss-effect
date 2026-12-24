import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlServer } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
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

const lineClasses = ["border-0", "align-middle", "border-2", "sm:align-middle", "p-0 pb-1", "p-0 pt-1", "align-baseline"]

/** A checkbox and an empty inline box of the same size on one line of text, for the baseline. */
const OnALine = Html.component({
  name: "OnALine",
  props: Schema.Struct({ class: Schema.optional(Schema.String) }),
  model: Schema.Struct({ class: Schema.String }),
  message: UiSchema.TaggedEnum({ ChoseClass: { class: Schema.String } })
}).make({
  init: ({ props }) => ({ class: props.class ?? "sm:border-4 sm:pb-1" }),
  update: { ChoseClass: ($, message) => $.evolve({ class: message.class }) },
  view: (h, model) =>
    h.div.children(
      h.p.children(
        Checkbox(h, { class: model.class }),
        " Text ",
        h.span.attr("id", "inline-box").class("inline-flex size-4.5 shrink-0 sm:size-4")
      ),
      lineClasses.map((name) =>
        h.button.attr("data-class", name).on("click", { _tag: "ChoseClass" as const, class: name }).children(name)
      )
    )
})

describe("checkbox", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await page.viewport(1280, 800)
    await mounted?.unmount()
    mounted = undefined
  })

  const box = (label: string) => document.querySelector<HTMLElement>(`#${label} [data-slot=checkbox]`)!
  const indicator = (label: string) => box(label).querySelector<HTMLElement>("[data-slot=checkbox-indicator]")
  const submitted = () => new FormData(document.querySelector<HTMLFormElement>("#form")!).get("terms")

  it("ticks and unticks from a click, its label and Space, showing the tick only while checked", async () => {
    mounted = await mount(Example)
    expect(box("terms").getAttribute("aria-checked")).toBe("false")
    expect(indicator("terms")).toBeNull()
    expect(box("terms").getBoundingClientRect().width).toBeGreaterThan(10)
    expect(submitted()).toBeNull()

    await userEvent.click(box("terms"))
    await mounted.settle()
    expect(box("terms").getAttribute("aria-checked")).toBe("true")
    expect(indicator("terms")).not.toBeNull()
    expect(indicator("terms")!.getBoundingClientRect().width).toBeGreaterThan(10)
    expect(indicator("terms")!.querySelector("path")!.getAttribute("d")).toBe("M5.252 12.7 10.2 18.63 18.748 5.37")
    expect(submitted()).toBe("yes")

    await userEvent.click(document.querySelector("#terms")!, { position: { x: 80, y: 5 } })
    await mounted.settle()
    expect(box("terms").getAttribute("aria-checked")).toBe("false")
    expect(indicator("terms")).toBeNull()

    box("terms").focus()
    await userEvent.keyboard(" ")
    await mounted.settle()
    expect(box("terms").getAttribute("aria-checked")).toBe("true")

    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(box("terms").getAttribute("aria-checked")).toBe("true")
  })

  it("an indeterminate checkbox shows a dash until a click ticks it", async () => {
    mounted = await mount(Example)
    expect(box("all").getAttribute("aria-checked")).toBe("mixed")
    expect(indicator("all")!.querySelector("path")!.getAttribute("d")).toBe("M5.252 12h13.496")

    await userEvent.click(box("all"))
    await mounted.settle()
    expect(box("all").getAttribute("aria-checked")).toBe("true")
    expect(indicator("all")!.querySelector("path")!.getAttribute("d")).toBe("M5.252 12.7 10.2 18.63 18.748 5.37")
  })

  it("a disabled checkbox ignores clicks", async () => {
    mounted = await mount(Example)
    const locked = document.querySelector<HTMLButtonElement>("[aria-label=Locked]")!
    expect(locked.disabled).toBe(true)
    await userEvent.click(locked, { force: true })
    await mounted.settle()
    expect(locked.getAttribute("aria-checked")).toBe("true")
  })

  it("is lifted in server HTML too, unless a class aligns it", async () => {
    const styleOf = async (name: string) => {
      const { html } = await Effect.runPromise(HtmlServer.renderToHtml(OnALine, { class: name }))
      return new DOMParser().parseFromString(html, "text/html").querySelector("[data-slot=checkbox]")!.getAttribute("style")
    }
    expect(await styleOf("size-5")).toBe("cursor:inherit;vertical-align:1px")
    expect(await styleOf("align-middle cursor-help")).toBeNull()
  })

  it("sits on a line of text as an inline box does, whatever its border and padding become", async () => {
    await page.viewport(1280, 800)
    mounted = await mount(OnALine)
    const checkbox = document.querySelector<HTMLElement>("[data-slot=checkbox]")!
    const drop = () =>
      checkbox.getBoundingClientRect().bottom - document.querySelector("#inline-box")!.getBoundingClientRect().bottom
    expect(checkbox.style.verticalAlign).toBe("8px")
    expect(drop()).toBeCloseTo(0, 1)

    await page.viewport(500, 800)
    await expect.poll(() => checkbox.style.verticalAlign).toBe("1px")
    expect(drop()).toBeCloseTo(0, 1)
    await page.viewport(1280, 800)
    await expect.poll(() => checkbox.style.verticalAlign).toBe("8px")

    const choose = async (name: string) => {
      await userEvent.click(document.querySelector(`[data-class="${name}"]`)!)
      await expect.poll(() => checkbox.classList.contains(name.split(" ").at(-1)!)).toBe(true)
    }
    await choose("border-0")
    expect(checkbox.style.verticalAlign).toBe("0px")
    expect(drop()).toBeCloseTo(0, 1)

    // An alignment of the caller's takes over, and gives way again.
    await choose("align-middle")
    expect(checkbox.style.verticalAlign).toBe("")
    expect(getComputedStyle(checkbox).verticalAlign).toBe("middle")

    await choose("border-2")
    expect(checkbox.style.verticalAlign).toBe("2px")
    expect(drop()).toBeCloseTo(0, 1)

    // One behind a screen variant takes over only while it matches.
    await choose("sm:align-middle")
    expect(getComputedStyle(checkbox).verticalAlign).toBe("middle")
    await page.viewport(500, 800)
    await expect.poll(() => checkbox.style.verticalAlign).toBe("1px")
    expect(drop()).toBeCloseTo(0, 1)
    await page.viewport(1280, 800)
    await expect.poll(() => getComputedStyle(checkbox).verticalAlign).toBe("middle")

    // Padding that moves from one end to the other leaves the content as large as it was.
    await choose("p-0 pb-1")
    expect(checkbox.style.verticalAlign).toBe("5px")
    expect(drop()).toBeCloseTo(0, 1)
    await choose("p-0 pt-1")
    expect(checkbox.style.verticalAlign).toBe("1px")
    expect(drop()).toBeCloseTo(0, 1)

    await choose("align-baseline")
    expect(checkbox.style.verticalAlign).toBe("1px")
    expect(drop()).toBeCloseTo(0, 1)
  })
})
