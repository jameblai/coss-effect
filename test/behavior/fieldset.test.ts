import { FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { Input } from "#ui/input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Fieldset } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({ ToggledLocked: {} })

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ locked: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ locked: false }),
  update: { ToggledLocked: ($) => $.evolve({ locked: !$.model.locked }) },
  view: (h, model) =>
    h.div.children(
      h.button.attr("id", "lock").on("click", Message.ToggledLocked()).children("Lock"),
      Fieldset(h, {
        props: { disabled: model.locked },
        view: (fieldset) =>
          FieldsetRoot(h, fieldset, { class: "flex w-full flex-col gap-6" }).children(
            FieldsetLegend(h, fieldset).children("Billing Details"),
            ["Company", "Tax ID"].map((name) =>
              Field(h, {
                key: name,
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children(name),
                    Input(h, { element: field.control(h.input) }).attr("type", "text")
                  )
              })
            )
          )
      })
    )
})

describe("fieldset", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  it("is named by its legend, and disables and dims its fields while disabled", async () => {
    mounted = await mount(Example)
    const fieldset = document.querySelector<HTMLFieldSetElement>("[data-slot=fieldset]")!
    const legend = document.querySelector<HTMLElement>("[data-slot=fieldset-legend]")!
    expect(fieldset.getAttribute("aria-labelledby")).toBe(legend.id)
    const inputs = () => Array.from(document.querySelectorAll<HTMLInputElement>("[data-slot=input]"))

    await userEvent.type(inputs()[0]!, "Acme")
    expect(inputs()[0]!.value).toBe("Acme")

    await userEvent.click(document.querySelector("#lock")!)
    await expect.poll(() => fieldset.disabled).toBe(true)
    // The fields hear of it from the fieldset, a render later.
    await expect.poll(() => document.querySelectorAll("[data-slot=field-label][data-disabled]").length).toBe(2)
    expect(legend.hasAttribute("data-disabled")).toBe(true)
    for (const input of inputs()) {
      expect(input.matches(":disabled")).toBe(true)
      expect(getComputedStyle(input.parentElement!).opacity).toBe("0.64")
    }
    for (const label of document.querySelectorAll("[data-slot=field-label]")) {
      expect(getComputedStyle(label).opacity).toBe("0.64")
    }

    await userEvent.click(document.querySelector("#lock")!)
    await expect.poll(() => inputs().every((input) => !input.matches(":disabled"))).toBe(true)
  })
})
