import { Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { CheckboxGroup, Combobox, Field, Fieldset, RadioGroup, Select } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import {
  ComboboxChips,
  ComboboxChipsInput,
  comboboxDefaults,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxTrigger,
  ComboboxValue
} from "#ui/combobox"
import {
  FieldControl,
  FieldDescription,
  FieldError,
  FieldItem,
  FieldLabel,
  type FieldParts,
  FieldRoot,
  FieldValidity
} from "#ui/field"
import { FieldsetLegend } from "#ui/fieldset"
import { Input } from "#ui/input"
import { InputGroup, InputGroupInput, InputGroupTextarea } from "#ui/input-group"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { SelectButton, selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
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
                FieldValidity(field, (validity) =>
                  h.p.attr("id", "frameworks-state").children(
                    `${validity.touched ? "touched" : "untouched"} ${validity.focused ? "focused" : "blurred"}`
                  )),
                CheckboxGroup(h, {
                  props: { value: model.frameworks },
                  onEmit: { Updated: ({ value }) => GroupMessage.UpdatedFrameworks({ value }) },
                  view: (checkboxGroup) =>
                    field.focusWithin(CheckboxGroupRoot(h, checkboxGroup)).children(
                      ["react", "vue", "svelte"].map((value) => {
                        const disabled = value === "svelte"
                        return FieldItem(h, field, { disabled }).children(
                          FieldLabel(h, field, { disabled, for: null }).children(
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

const frameworkItems = [{ value: "next", label: "Next.js" }, { value: "vite", label: "Vite" }]

const SelectMessage = UiSchema.TaggedEnum({
  RequestedOpenFramework: {},
  RequestedCloseFramework: {},
  SelectedFramework: { value: Schema.NullOr(Schema.String) }
})

/** A select in a field: the two share an `id`, and the field's root follows the focus into the popup. */
const FrameworkField = Html.component({
  name: "FrameworkField",
  model: Schema.Struct({ open: Schema.Boolean, framework: Schema.NullOr(Schema.String) }),
  message: SelectMessage
}).make({
  init: () => ({ open: false, framework: "next" }),
  update: {
    RequestedOpenFramework: ($) => $.evolve({ open: true }),
    RequestedCloseFramework: ($) => $.evolve({ open: false }),
    SelectedFramework: ($, { value }) => $.evolve({ framework: value })
  },
  view: (h, model) =>
    h.div.children(
      Field(h, {
        props: { id: "framework" },
        view: (field) =>
          Select(h, {
            props: {
              ...selectDefaults,
              id: "framework",
              open: model.open,
              value: model.framework,
              items: frameworkItems
            },
            onEmit: (event) => {
              if (event._tag === "RequestedOpen") return SelectMessage.RequestedOpenFramework()
              if (event._tag === "RequestedClose") return SelectMessage.RequestedCloseFramework()
              if (event._tag === "Picked") {
                return SelectMessage.SelectedFramework({ value: typeof event.value === "string" ? event.value : null })
              }
              return undefined
            },
            view: (select) =>
              field.focusWithin(FieldRoot(h, field)).children(
                FieldLabel(h, field).children("Framework"),
                SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
                SelectPopup(h, select)?.children(
                  frameworkItems.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                )
              )
          })
      }),
      h.button.attr("id", "after").children("Next")
    )
})

const FruitMessage = UiSchema.TaggedEnum({
  RequestedOpenFruit: {},
  RequestedCloseFruit: {},
  PickedFruit: { value: Schema.Union([Schema.NullOr(Schema.String), Schema.Array(Schema.String)]) },
  RequestedInputValueFruit: { text: Schema.String }
})

/** A combobox in a field: its text input, or its button, is the field's control. */
const FruitField = Html.component({
  name: "FruitField",
  props: Schema.Struct({ look: Schema.Literals(["input", "chips", "button"]) }),
  model: Schema.Struct({
    open: Schema.Boolean,
    fruit: Schema.Union([Schema.NullOr(Schema.String), Schema.Array(Schema.String)]),
    text: Schema.String
  }),
  message: FruitMessage
}).make({
  init: ($) => ({ open: false, fruit: $.props.look === "chips" ? [] : null, text: "" }),
  update: {
    RequestedOpenFruit: ($) => $.evolve({ open: true }),
    RequestedCloseFruit: ($) => $.evolve({ open: false }),
    PickedFruit: ($, { value }) => $.evolve({ fruit: value }),
    RequestedInputValueFruit: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    h.div.children(
      Field(h, {
        props: { id: "fruit", described: true },
        view: (field) =>
          Combobox(h, {
            props: {
              ...comboboxDefaults,
              id: "fruit",
              open: model.open,
              value: model.fruit,
              inputValue: model.text,
              items: [{ value: "apple", label: "Apple" }, { value: "kiwi", label: "Kiwi" }],
              multiple: h.props.look === "chips",
              inputInPopup: h.props.look === "button",
              disabled: field.disabled
            },
            onEmit: {
              RequestedOpen: () => FruitMessage.RequestedOpenFruit(),
              RequestedClose: () => FruitMessage.RequestedCloseFruit(),
              Picked: ({ value }) => FruitMessage.PickedFruit({ value }),
              RequestedInputValue: ({ inputValue }) => FruitMessage.RequestedInputValueFruit({ text: inputValue }),
              Highlighted: () => undefined,
              Settled: () => undefined
            },
            view: (combobox) => {
              const inPopup = h.props.look === "button"
              const root = FieldRoot(h, field)
              return (inPopup ? field.focusWithin(root) : root).children(
                FieldLabel(h, field).children("Fruit"),
                h.props.look === "input"
                  ? ComboboxInput(h, combobox, { element: field.control(h.input) })
                  : h.props.look === "chips"
                  ? ComboboxChips(h, combobox).children(
                    ComboboxChipsInput(h, combobox, { element: field.control(h.input) })
                  )
                  : SelectButton(h, { element: ComboboxTrigger(h, combobox, { element: field.member(h.button) }) })
                    .children(ComboboxValue(h, combobox, { placeholder: "Select a fruit" })),
                ComboboxPopup(h, combobox)?.children(
                  inPopup && ComboboxInput(h, combobox, { showTrigger: false }).attr("aria-label", "Search fruits"),
                  ComboboxList(h, combobox, {
                    children: combobox.items.map((item) =>
                      ComboboxItem(h, combobox, { value: item.value }).children(item.label)
                    )
                  })
                ),
                FieldDescription(h, field).children("One you like.")
              )
            }
          })
      }),
      h.button.attr("id", "after").children("Next")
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
            control(field),
            FieldValidity(field, (validity) => validity.disabled && h.p.children("Locked"))
          )
      })
    return h.div.children(
      h.button.attr("id", "lock").on("click", LockMessage.ToggledLocked()).children("Lock"),
      inField("input", (field) => Input(h, { element: field.control(h.input) })),
      inField("input with a value", (field) => Input(h, { element: field.control(h.input), props: { value: "Ada" } })),
      inField("textarea", (field) => Textarea(h, { element: field.control(h.textarea) })),
      inField("unstyled", (field) => FieldControl(h, field)),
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
    expect(svelte.closest("[data-slot=field-item]")!.hasAttribute("data-disabled")).toBe(true)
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

  it("follows the focus through a group, and is touched once the group is left", async () => {
    mounted = await mount(Groups)
    const state = () => document.querySelector("#frameworks-state")!.textContent
    expect(state()).toBe("untouched blurred")

    await userEvent.tab()
    await expect.poll(state).toBe("untouched focused")
    expect(document.activeElement?.closest("[data-slot=field]")).toBe(root())
    expect(root().hasAttribute("data-focused")).toBe(true)

    await userEvent.tab()
    await mounted.settle()
    expect(document.activeElement?.closest("[data-slot=field]")).toBe(root())
    expect(root().hasAttribute("data-touched")).toBe(false)

    await userEvent.tab()
    const plan = document.querySelectorAll<HTMLElement>("[data-slot=field]")[1]!
    await expect.poll(state).toBe("touched blurred")
    await expect.poll(() => plan.hasAttribute("data-focused")).toBe(true)
    expect(document.activeElement?.closest("[data-slot=field]")).toBe(plan)
    expect(root().hasAttribute("data-focused")).toBe(false)
    expect(root().hasAttribute("data-touched")).toBe(true)
    expect(plan.hasAttribute("data-touched")).toBe(false)
  })

  it("names a select with its label, and follows the focus into its popup", async () => {
    mounted = await mount(FrameworkField)
    const trigger = document.querySelector<HTMLButtonElement>("[data-slot=select-trigger]")!
    const label = document.querySelector<HTMLLabelElement>("[data-slot=field-label]")!
    expect(label.control).toBe(trigger)
    await expect.element(page.getByRole("combobox", { name: "Framework" })).toBeVisible()

    await userEvent.click(label)
    const popup = () => document.querySelector("[data-slot=select-popup]")
    await expect.poll(() => popup()?.contains(document.activeElement)).toBe(true)
    await expect.poll(() => root().hasAttribute("data-focused")).toBe(true)
    expect(root().hasAttribute("data-touched")).toBe(false)

    await userEvent.click(page.getByRole("option", { name: "Vite" }))
    await expect.poll(popup).toBeNull()
    expect(document.querySelector("[data-slot=select-value]")!.textContent).toBe("Vite")
    expect(root().hasAttribute("data-touched")).toBe(false)

    await userEvent.click(document.querySelector("#after")!)
    await expect.poll(() => root().hasAttribute("data-touched")).toBe(true)
    expect(root().hasAttribute("data-focused")).toBe(false)
  })

  for (const look of ["input", "chips"] as const) {
    it(`names a combobox with its label, which focuses it when clicked, ${look}`, async () => {
      mounted = await mount(FruitField, { look })
      const input = document.querySelector<HTMLInputElement>("[data-slot=field] input")!
      const label = document.querySelector<HTMLLabelElement>("[data-slot=field-label]")!
      expect(label.control).toBe(input)
      await expect.element(page.getByRole("combobox", { name: "Fruit" })).toBe(input)
      expect(input.getAttribute("aria-describedby")).toBe(document.querySelector("[data-slot=field-description]")!.id)

      await userEvent.click(label)
      await expect.poll(() => root().hasAttribute("data-focused")).toBe(true)
      expect(document.activeElement).toBe(input)
      expect(input.getAttribute("aria-expanded")).toBe("false")

      await userEvent.keyboard("ki")
      await userEvent.click(page.getByRole("option", { name: "Kiwi" }))
      await expect.poll(() => document.querySelector("[data-slot=combobox-popup]")).toBeNull()
      expect(document.activeElement).toBe(input)
      expect(root().hasAttribute("data-touched")).toBe(false)

      await userEvent.click(document.querySelector("#after")!)
      await expect.poll(() => root().hasAttribute("data-touched")).toBe(true)
      expect(root().hasAttribute("data-focused")).toBe(false)
    })
  }

  it("names a combobox's button with its label, and follows the focus into its popup", async () => {
    mounted = await mount(FruitField, { look: "button" })
    const trigger = document.querySelector<HTMLButtonElement>("[data-slot=combobox-trigger]")!
    const label = document.querySelector<HTMLLabelElement>("[data-slot=field-label]")!
    const popup = () => document.querySelector("[data-slot=combobox-popup]")
    expect(label.control).toBe(trigger)
    await expect.element(page.getByRole("combobox", { name: "Fruit" })).toBe(trigger)

    await userEvent.click(trigger)
    await expect.poll(() => popup()?.contains(document.activeElement)).toBe(true)
    await expect.poll(() => root().hasAttribute("data-focused")).toBe(true)
    expect(root().hasAttribute("data-touched")).toBe(false)

    await userEvent.click(page.getByRole("option", { name: "Kiwi" }))
    await expect.poll(popup).toBeNull()
    expect(trigger.textContent).toBe("Kiwi")
    expect(root().hasAttribute("data-touched")).toBe(false)

    await userEvent.click(document.querySelector("#after")!)
    await expect.poll(() => root().hasAttribute("data-touched")).toBe(true)
    expect(root().hasAttribute("data-focused")).toBe(false)

    await userEvent.click(label)
    await expect.poll(() => root().hasAttribute("data-focused")).toBe(true)
  })

  it("disables whichever control is drawn on it", async () => {
    mounted = await mount(Lockable)
    const controls = Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea"))
    expect(controls).toHaveLength(6)
    expect(controls.map((control) => control.disabled)).toEqual(controls.map(() => false))

    await userEvent.click(document.querySelector("#lock")!)
    await expect.poll(() => controls.map((control) => control.disabled)).toEqual(controls.map(() => true))
    expect(controls.map((control) => control.hasAttribute("data-disabled"))).toEqual(controls.map(() => true))
    expect(document.querySelectorAll("p")).toHaveLength(6)

    await userEvent.click(document.querySelector("#lock")!)
    await expect.poll(() => controls.map((control) => control.disabled)).toEqual(controls.map(() => false))
    expect(document.querySelectorAll("p")).toHaveLength(0)
  })
})
