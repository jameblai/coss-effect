import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Textarea } from "#ui/textarea"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  UpdatedMessageTextarea: { value: Schema.String },
  ClickedClear: {},
  UpdatedDraftTextarea: { value: Schema.String },
  ToggledLocked: {}
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ message: Schema.String, draft: Schema.String, locked: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ message: "", draft: "", locked: false }),
  update: {
    UpdatedMessageTextarea: ($, { value }) => $.evolve({ message: value }),
    ClickedClear: ($) => $.evolve({ message: "" }),
    UpdatedDraftTextarea: ($, { value }) => $.evolve({ draft: value }),
    ToggledLocked: ($) => $.evolve({ locked: !$.model.locked })
  },
  view: (h, model) =>
    h.div.class("w-64").children(
      Textarea(h, {
        props: { value: model.message, disabled: model.locked },
        onUpdate: ({ value }) => Message.UpdatedMessageTextarea({ value })
      }).attrs({ "aria-label": "Message", placeholder: "Type your message here" }),
      h.button.attr("id", "clear").on("click", Message.ClickedClear()).children("Clear"),
      h.output.children(`${model.message.length}`),
      h.button.attr("id", "lock").on("click", Message.ToggledLocked()).children("Lock"),
      // Uncontrolled, and reports each edit.
      Textarea(h, { onUpdate: ({ value }) => Message.UpdatedDraftTextarea({ value }) })
        .attrs({ id: "draft", "aria-label": "Draft" }),
      h.p.attr("id", "draft-length").children(String(model.draft.length))
    )
})

describe("textarea", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const textarea = () => document.querySelector<HTMLTextAreaElement>("[data-slot=textarea]")!

  it("sends what is typed, grows with its lines and clears from the Model", async () => {
    mounted = await mount(Example)
    const empty = textarea().getBoundingClientRect().height
    expect(empty).toBeGreaterThan(50)

    await userEvent.click(textarea())
    await userEvent.keyboard("one{Enter}two{Enter}three{Enter}four{Enter}five")
    await mounted.settle()
    expect(document.querySelector("output")!.textContent).toBe(String("one\ntwo\nthree\nfour\nfive".length))
    expect(textarea().getBoundingClientRect().height).toBeGreaterThan(empty)

    await userEvent.click(document.querySelector("#clear")!)
    await mounted.settle()
    expect(textarea().value).toBe("")
    expect(textarea().getBoundingClientRect().height).toBe(empty)
  })

  it("is disabled and dims while the Model says so", async () => {
    mounted = await mount(Example)
    await userEvent.click(document.querySelector("#lock")!)
    await mounted.settle()
    expect(textarea().disabled).toBe(true)
    expect(textarea().hasAttribute("data-disabled")).toBe(true)
    expect(getComputedStyle(textarea().parentElement!).opacity).toBe("0.64")

    await userEvent.click(document.querySelector("#lock")!)
    await mounted.settle()
    await userEvent.type(textarea(), "hi")
    await mounted.settle()
    expect(document.querySelector("output")!.textContent).toBe("2")
  })

  it("keeps and sends what is typed when it has no value", async () => {
    mounted = await mount(Example)
    const draft = document.querySelector<HTMLTextAreaElement>("#draft")!
    await userEvent.type(draft, "hello")
    await mounted.settle()
    expect(draft.value).toBe("hello")
    expect(document.querySelector("#draft-length")!.textContent).toBe("5")
  })
})
