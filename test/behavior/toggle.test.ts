import { Toggle } from "#ui/toggle"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  ToggledBold: { pressed: Schema.Boolean },
  ToggledItalic: { pressed: Schema.Boolean }
})

const Editor = Html.component({
  name: "Editor",
  model: Schema.Struct({ bold: Schema.Boolean, italic: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ bold: false, italic: true }),
  update: {
    ToggledBold: ($, { pressed }) => $.evolve({ bold: pressed }),
    ToggledItalic: ($, { pressed }) => $.evolve({ italic: pressed })
  },
  view: (h, model) =>
    h.div.class("flex items-center gap-1").children(
      Toggle(h, {
        variant: "outline",
        props: { pressed: model.bold },
        onToggle: ({ pressed }) => Message.ToggledBold({ pressed })
      })
        .attr("aria-label", "Bold")
        .children("B"),
      Toggle(h, {
        props: { pressed: model.italic, disabled: true },
        onToggle: ({ pressed }) => Message.ToggledItalic({ pressed })
      })
        .attr("aria-label", "Italic")
        .children("I"),
      h.p.attr("id", "state").children(`bold=${model.bold} italic=${model.italic}`)
    )
})

describe("toggle", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const bold = () => document.querySelector<HTMLButtonElement>("[aria-label=Bold]")!
  const italic = () => document.querySelector<HTMLButtonElement>("[aria-label=Italic]")!
  const state = () => document.querySelector("#state")!.textContent

  it("presses and releases with clicks, Space and Enter", async () => {
    mounted = await mount(Editor)
    const box = bold().getBoundingClientRect()
    expect(box.width).toBeGreaterThan(20)
    expect(box.height).toBeGreaterThan(20)
    expect(bold().getAttribute("aria-pressed")).toBe("false")
    expect(bold().hasAttribute("data-pressed")).toBe(false)

    await userEvent.click(bold())
    await mounted.settle()
    expect(bold().getAttribute("aria-pressed")).toBe("true")
    expect(bold().hasAttribute("data-pressed")).toBe(true)
    expect(state()).toBe("bold=true italic=true")
    // The pressed look: the background changes.
    expect(getComputedStyle(bold()).backgroundColor).not.toBe("rgba(0, 0, 0, 0)")

    await userEvent.click(bold())
    await mounted.settle()
    expect(bold().getAttribute("aria-pressed")).toBe("false")

    bold().focus()
    await userEvent.keyboard(" ")
    await mounted.settle()
    expect(bold().getAttribute("aria-pressed")).toBe("true")
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(bold().getAttribute("aria-pressed")).toBe("false")
    expect(state()).toBe("bold=false italic=true")
  })

  it("a disabled toggle ignores clicks and leaves the tab order", async () => {
    mounted = await mount(Editor)
    expect(italic().disabled).toBe(true)
    expect(italic().hasAttribute("data-disabled")).toBe(true)
    expect(getComputedStyle(italic()).opacity).toBe("0.64")
    await userEvent.click(italic(), { force: true })
    await mounted.settle()
    expect(state()).toBe("bold=false italic=true")

    bold().focus()
    await userEvent.tab()
    expect(document.activeElement).not.toBe(italic())
  })
})
