import { Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { CheckboxGroup, Field, Fieldset, RadioGroup } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import {
  FieldDescription,
  FieldError,
  FieldItem,
  FieldLabel,
  type FieldParts,
  FieldRoot
} from "#ui/field"
import { FieldsetLegend } from "#ui/fieldset"
import { Input } from "#ui/input"
import { InputGroup, InputGroupInput, InputGroupTextarea } from "#ui/input-group"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { Textarea } from "#ui/textarea"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  UpdatedEmailInput: { value: Schema.String }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ email: Schema.String }),
  message: Message
}).make({
  init: () => ({ email: "" }),
  update: {
    UpdatedEmailInput: ($, { value }) => $.evolve({ email: value })
  },
  view: (h, model) =>
    Field(h, {
      props: {
        described: true,
        invalid: model.email !== "" && !model.email.includes("@"),
        filled: model.email !== ""
      },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children("Email"),
          Input(h, {
            element: field.control(h.input),
            props: { value: model.email },
            onUpdate: ({ value }) => Message.UpdatedEmailInput({ value })
          }).attrs({ placeholder: "Enter your email", type: "email" }),
          FieldDescription(h, field).children("We never share it."),
          FieldError(h, field)?.children("Please enter a valid email address.")
        )
    })
})

const GroupMessage = UiSchema.TaggedEnum({
  UpdatedFrameworks: { value: Schema.Array(Schema.String) },
  UpdatedPlan: { value: Schema.String }
})

const Groups = Html.component({
  name: "Groups",
  model: Schema.Struct({ frameworks: Schema.Array(Schema.String), plan: Schema.String }),
  message: GroupMessage
}).make({
  init: () => ({ frameworks: ["react"], plan: "free" }),
  update: {
    UpdatedFrameworks: ($, { value }) => $.evolve({ frameworks: value }),
    UpdatedPlan: ($, { value }) => $.evolve({ plan: value })
  },
  view: (h, model) =>
    h.div.children(
      h.output.children(`${model.frameworks.join(",")} ${model.plan}`),
      Fieldset(h, {
        key: "frameworks",
        props: {},
        view: (fieldset) =>
          Field(h, {
            view: (field) =>
              FieldRoot(h, field, { element: fieldset.root(h.fieldset) }).children(
                FieldsetLegend(h, fieldset).children("Frameworks"),
                CheckboxGroup(h, {
                  props: { value: model.frameworks },
                  onEmit: { Updated: ({ value }) => GroupMessage.UpdatedFrameworks({ value }) },
                  view: (checkboxGroup) =>
                    field.focusWithin(CheckboxGroupRoot(h, checkboxGroup)).children(
                      ["react", "vue", "svelte"].map((value) => {
                        const disabled = value === "svelte"
                        return FieldItem(h, field, { disabled }).children(
                          FieldLabel(h, field, { for: null }).children(
                            Checkbox(h, { key: value, element: field.member(h.button), props: { value, disabled } }),
                            h.span.attr("id", `${value}-text`).children(value)
                          )
                        )
                      })
                    )
                })
              )
          })
      }),
      Field(h, {
        key: "plan",
        view: (field) =>
          FieldRoot(h, field).children(
            RadioGroup(h, {
              props: { value: model.plan, items: [{ value: "free" }, { value: "pro" }] },
              onEmit: { Picked: ({ value }) => GroupMessage.UpdatedPlan({ value }) },
              view: (radioGroup) =>
                field.focusWithin(RadioGroupRoot(h, radioGroup)).attr("aria-label", "Plan").children(
                  ["free", "pro"].map((value) =>
                    FieldItem(h, field).children(
                      FieldLabel(h, field, { for: null }).children(
                        Radio(h, radioGroup, { element: field.member(h.button), value }),
                        h.span.attr("id", `${value}-text`).children(value)
                      )
                    )
                  )
                )
            })
          )
      })
    )
})

const LockMessage = UiSchema.TaggedEnum({ ToggledLocked: {} })

/** Fields whose controls are never told they are disabled: only the field is. */
const Lockable = Html.component({
  name: "Lockable",
  model: Schema.Struct({ locked: Schema.Boolean }),
  message: LockMessage
}).make({
  init: () => ({ locked: false }),
  update: { ToggledLocked: ($) => $.evolve({ locked: !$.model.locked }) },
  view: (h, model) => {
    const inField = (key: string, control: (field: FieldParts) => View.Content<typeof LockMessage.Type>) =>
      Field(h, {
        key,
        props: { disabled: model.locked },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children(key),
            control(field)
          )
      })
    return h.div.children(
      h.button.attr("id", "lock").on("click", LockMessage.ToggledLocked()).children("Lock"),
      inField("input", (field) => Input(h, { element: field.control(h.input) })),
      inField("input with a value", (field) => Input(h, { element: field.control(h.input), props: { value: "Ada" } })),
      inField("textarea", (field) => Textarea(h, { element: field.control(h.textarea) })),
      inField("unstyled", (field) => field.control(h.input)),
      inField("grouped input", (field) =>
        InputGroup(h).children(InputGroupInput(h, { element: field.control(h.input) }))),
      inField("grouped textarea", (field) =>
        InputGroup(h).children(InputGroupTextarea(h, { element: field.control(h.textarea) })))
    )
  }
})

describe("field", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const root = () => document.querySelector<HTMLElement>("[data-slot=field]")!
  const input = () => document.querySelector<HTMLInputElement>("[data-slot=input]")!
  const error = () => document.querySelector<HTMLElement>("[data-slot=field-error]")

  it("focuses from its label, shows its error while invalid, and is touched once left", async () => {
    mounted = await mount(Example)
    await userEvent.click(document.querySelector("[data-slot=field-label]")!)
    await expect.poll(() => root().hasAttribute("data-focused")).toBe(true)
    expect(document.activeElement).toBe(input())
    expect(input().getAttribute("aria-describedby")).toBe(
      document.querySelector("[data-slot=field-description]")!.id
    )

    await userEvent.keyboard("ada")
    await expect.poll(() => error()?.textContent).toBe("Please enter a valid email address.")
    expect(input().getAttribute("aria-invalid")).toBe("true")
    expect(root().hasAttribute("data-invalid")).toBe(true)
    // The frame turns the destructive colour.
    const invalidBorder = getComputedStyle(input().parentElement!).borderColor

    await userEvent.keyboard("@coss.com")
    await expect.poll(error).toBeNull()
    expect(root().hasAttribute("data-valid")).toBe(true)
    expect(getComputedStyle(input().parentElement!).borderColor).not.toBe(invalidBorder)

    await userEvent.tab()
    await expect.poll(() => root().hasAttribute("data-touched")).toBe(true)
    expect(root().hasAttribute("data-focused")).toBe(false)
    expect(root().hasAttribute("data-filled")).toBe(true)
  })

  it("ticks an item's checkbox from its label's text, and leaves a disabled item alone", async () => {
    mounted = await mount(Groups)
    const picked = () => document.querySelector("output")!.textContent
    const legend = document.querySelector("[data-slot=fieldset-legend]")!
    expect(document.querySelector("fieldset")!.getAttribute("aria-labelledby")).toBe(legend.id)
    for (const label of document.querySelectorAll<HTMLLabelElement>("[data-slot=field-label]")) {
      expect(label.control).toBe(label.querySelector("button"))
    }

    await userEvent.click(document.querySelector("#vue-text")!)
    await expect.poll(picked).toBe("react,vue free")

    const svelte = document.querySelector("#svelte-text")!
    expect(getComputedStyle(svelte.parentElement!).opacity).toBe("0.64")
    expect(getComputedStyle(document.querySelector("#vue-text")!.parentElement!).opacity).toBe("1")
    // Forced: the label of a disabled control takes no press.
    await userEvent.click(svelte, { force: true })
    await mounted.settle()
    expect(picked()).toBe("react,vue free")
  })

  it("picks an item's radio from its label's text", async () => {
    mounted = await mount(Groups)
    await userEvent.click(document.querySelector("#pro-text")!)
    await expect.poll(() => document.querySelector("output")!.textContent).toBe("react pro")
  })

  it("a group's root on focusWithin reports the focus, and that the group was left", async () => {
    mounted = await mount(Groups)
    await userEvent.tab()
    await expect.poll(() => root().hasAttribute("data-focused")).toBe(true)
    expect(root().hasAttribute("data-touched")).toBe(false)

    const plan = document.querySelectorAll<HTMLElement>("[data-slot=field]")[1]!
    plan.querySelector<HTMLElement>("[data-slot=radio]")!.focus()
    await expect.poll(() => root().hasAttribute("data-touched")).toBe(true)
    expect(root().hasAttribute("data-focused")).toBe(false)
    await expect.poll(() => plan.hasAttribute("data-focused")).toBe(true)
  })

  it("disables whichever control is drawn on it", async () => {
    mounted = await mount(Lockable)
    const controls = Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea"))
    expect(controls).toHaveLength(6)
    expect(controls.map((control) => control.disabled)).toEqual(controls.map(() => false))

    await userEvent.click(document.querySelector("#lock")!)
    await expect.poll(() => controls.map((control) => control.disabled)).toEqual(controls.map(() => true))
    for (const label of document.querySelectorAll("[data-slot=field-label]")) {
      expect(getComputedStyle(label).opacity).toBe("0.64")
    }

    await userEvent.click(document.querySelector("#lock")!)
    await expect.poll(() => controls.map((control) => control.disabled)).toEqual(controls.map(() => false))
  })
})
