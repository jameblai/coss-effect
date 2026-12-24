import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Input } from "#ui/input"
import { Label } from "#ui/label"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  UpdatedNameInput: { value: Schema.String },
  UpdatedDraftInput: { value: Schema.String },
  ToggledLocked: {}
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ name: Schema.String, draft: Schema.String, locked: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ name: "", draft: "", locked: false }),
  update: {
    // Upper case, so the test sees the Model's value and not only what the browser typed.
    UpdatedNameInput: ($, { value }) => $.evolve({ name: value.toUpperCase() }),
    UpdatedDraftInput: ($, { value }) => $.evolve({ draft: value }),
    ToggledLocked: ($) => $.evolve({ locked: !$.model.locked })
  },
  view: (h, model) =>
    h.div.children(
      Label(h).attr("for", "name").children("Name"),
      Input(h, {
        props: { value: model.name, disabled: model.locked },
        onUpdate: ({ value }) => Message.UpdatedNameInput({ value })
      }).attrs({ id: "name", placeholder: "Your name" }),
      h.button.attr("id", "lock").on("click", Message.ToggledLocked()).children("Lock"),
      h.output.children(model.name),
      // Uncontrolled: keeps what the user types.
      Input(h, { size: "sm" }).attrs({ id: "free", "aria-label": "Free text" }),
      // Uncontrolled, and reports each edit.
      Input(h, {
        props: { disabled: model.locked },
        onUpdate: ({ value }) => Message.UpdatedDraftInput({ value })
      }).attrs({ id: "draft", "aria-label": "Draft" }),
      h.p.attr("id", "draft-length").children(String(model.draft.length))
    )
})

describe("input", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const input = () => document.querySelector<HTMLInputElement>("#name")!

  it("takes focus from its label, sends what is typed, and shows the Model's value", async () => {
    mounted = await mount(Example)
    const frame = input().parentElement!
    expect(frame.dataset["slot"]).toBe("input-control")
    expect(frame.getBoundingClientRect().height).toBeGreaterThan(20)

    await userEvent.click(document.querySelector("label")!)
    expect(document.activeElement).toBe(input())

    await userEvent.keyboard("ada")
    await mounted.settle()
    expect(input().value).toBe("ADA")
    expect(document.querySelector("output")!.textContent).toBe("ADA")
    // The frame shows the focus ring of a focused control.
    expect(getComputedStyle(frame).boxShadow).not.toBe("none")
  })

  it("is disabled and takes no input while the Model says so", async () => {
    mounted = await mount(Example)
    await userEvent.click(document.querySelector("#lock")!)
    await mounted.settle()
    expect(input().disabled).toBe(true)
    expect(input().hasAttribute("data-disabled")).toBe(true)
    expect(getComputedStyle(input().parentElement!).opacity).toBe("0.64")

    await userEvent.click(document.querySelector("#lock")!)
    await mounted.settle()
    expect(input().disabled).toBe(false)
    await userEvent.type(input(), "x")
    await mounted.settle()
    expect(input().value).toBe("X")
  })

  it("keeps what is typed when it has no value", async () => {
    mounted = await mount(Example)
    const free = document.querySelector<HTMLInputElement>("#free")!
    await userEvent.type(free, "hello")
    await userEvent.type(input(), "a")
    await mounted.settle()
    expect(free.value).toBe("hello")
  })

  it("sends what is typed when it has no value", async () => {
    mounted = await mount(Example)
    const draft = document.querySelector<HTMLInputElement>("#draft")!
    await userEvent.type(draft, "hello")
    await mounted.settle()
    expect(draft.value).toBe("hello")
    expect(document.querySelector("#draft-length")!.textContent).toBe("5")

    await userEvent.click(document.querySelector("#lock")!)
    await mounted.settle()
    expect(draft.disabled).toBe(true)
    expect(draft.value).toBe("hello")
  })
})
