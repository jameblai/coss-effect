import {
  Field as CossField,
  FieldControl as CossFieldControl,
  FieldDescription as CossFieldDescription,
  FieldError as CossFieldError,
  FieldItem as CossFieldItem,
  FieldLabel as CossFieldLabel,
  FieldValidity as CossFieldValidity
} from "@coss/ui/components/field"
import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import { CheckboxGroup as CossCheckboxGroup } from "@coss/ui/components/checkbox-group"
import {
  Combobox as CossCombobox,
  ComboboxInput as CossComboboxInput,
  ComboboxItem as CossComboboxItem,
  ComboboxList as CossComboboxList,
  ComboboxPopup as CossComboboxPopup
} from "@coss/ui/components/combobox"
import { Fieldset as CossFieldset, FieldsetLegend as CossFieldsetLegend } from "@coss/ui/components/fieldset"
import { Input as CossInput } from "@coss/ui/components/input"
import { Radio as CossRadio, RadioGroup as CossRadioGroup } from "@coss/ui/components/radio-group"
import { Textarea as CossTextarea } from "@coss/ui/components/textarea"
import {
  Select as CossSelect,
  SelectItem as CossSelectItem,
  SelectPopup as CossSelectPopup,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import { CheckboxGroup, Combobox, Field, Fieldset, RadioGroup, Select } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { comboboxDefaults, ComboboxInput, ComboboxItem, ComboboxList, ComboboxPopup } from "#ui/combobox"
import {
  FieldControl,
  FieldDescription,
  FieldError,
  FieldItem,
  FieldLabel,
  FieldRoot,
  FieldValidity
} from "#ui/field"
import { FieldsetLegend } from "#ui/fieldset"
import { Input } from "#ui/input"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Textarea } from "#ui/textarea"
import { parity } from "../support/parity.tsx"

const frameworks = [["react", "React"], ["vue", "Vue"], ["svelte", "Svelte"]] as const
const plans = [["free", "Free"], ["pro", "Pro"], ["enterprise", "Enterprise"]] as const
const ignore = { Updated: () => undefined }

const focusControl = (body: HTMLElement) => body.querySelector<HTMLElement>("input, textarea")!.focus()

// An `invalid` root alone doesn't show a Base UI error: it waits for the control's own validity. `match`
// shows it, as the kit's error shows while the field is invalid.
describe("field", () => {
  it("label, input and description", async () => {
    const result = await parity({
      reference: (
        <CossField>
          <CossFieldLabel>Name</CossFieldLabel>
          <CossInput placeholder="Enter your name" type="text" />
          <CossFieldDescription>Visible on your profile</CossFieldDescription>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { described: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Name"),
              Input(h, { element: field.control(h.input) }).attrs({ placeholder: "Enter your name", type: "text" }),
              FieldDescription(h, field).children("Visible on your profile")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("not validated, without its error", async () => {
    const result = await parity({
      reference: (
        <CossField>
          <CossFieldLabel>
            Password <span className="text-destructive-foreground">*</span>
          </CossFieldLabel>
          <CossInput placeholder="Enter password" required type="password" />
          <CossFieldError>Please fill out this field.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Password ", h.span.class("text-destructive-foreground").children("*")),
              Input(h, { element: field.control(h.input) }).attrs({
                placeholder: "Enter password",
                required: "",
                type: "password"
              }),
              FieldError(h, field)?.children("Please fill out this field.")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("invalid, with its error", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossFieldLabel>Email</CossFieldLabel>
          <CossInput placeholder="Enter your email" type="email" />
          <CossFieldError match>Please enter a valid email address.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Email"),
              Input(h, { element: field.control(h.input) }).attrs({ placeholder: "Enter your email", type: "email" }),
              FieldError(h, field)?.children("Please enter a valid email address.")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("invalid and focused", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossFieldLabel>Email</CossFieldLabel>
          <CossInput placeholder="Enter your email" type="email" />
          <CossFieldError match>Please enter a valid email address.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Email"),
              Input(h, { element: field.control(h.input) }).attrs({ placeholder: "Enter your email", type: "email" }),
              FieldError(h, field)?.children("Please enter a valid email address.")
            )
        }),
      interact: focusControl
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: (
        <CossField disabled>
          <CossFieldLabel>Email</CossFieldLabel>
          <CossInput disabled placeholder="Enter your email" type="email" />
          <CossFieldDescription>This field is currently disabled.</CossFieldDescription>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { disabled: true, described: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Email"),
              // The field disables it.
              Input(h, { element: field.control(h.input) }).attrs({
                placeholder: "Enter your email",
                type: "email"
              }),
              FieldDescription(h, field).children("This field is currently disabled.")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("dirty and touched", async () => {
    const result = await parity({
      reference: (
        <CossField dirty touched>
          <CossFieldLabel>Email</CossFieldLabel>
          <CossInput placeholder="Enter your email" type="email" />
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { dirty: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Email"),
              Input(h, { element: field.control(h.input) }).attrs({ placeholder: "Enter your email", type: "email" })
            )
        }),
      // The kit's field is touched once its control loses focus: it takes no `touched` prop.
      interact: (body) => {
        focusControl(body)
        body.querySelector<HTMLElement>("input")!.blur()
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("textarea with a class on the root", async () => {
    const result = await parity({
      reference: (
        <CossField className="items-stretch gap-3">
          <CossFieldLabel>Bio</CossFieldLabel>
          <CossTextarea maxLength={500} placeholder="Tell us about yourself…" />
          <CossFieldDescription>Write a short bio. Maximum 500 characters.</CossFieldDescription>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { described: true },
          view: (field) =>
            FieldRoot(h, field, { class: "items-stretch gap-3" }).children(
              FieldLabel(h, field).children("Bio"),
              Textarea(h, { element: field.control(h.textarea) }).attrs({
                maxlength: "500",
                placeholder: "Tell us about yourself…"
              }),
              FieldDescription(h, field).children("Write a short bio. Maximum 500 characters.")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > textarea-control > textarea: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("invalid textarea, required", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossFieldLabel>
            Message <span className="text-destructive-foreground">*</span>
          </CossFieldLabel>
          <CossTextarea placeholder="Type your message here" required />
          <CossFieldError match>Please fill out this field.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Message ", h.span.class("text-destructive-foreground").children("*")),
              Textarea(h, { element: field.control(h.textarea) }).attrs({
                placeholder: "Type your message here",
                required: ""
              }),
              FieldError(h, field)?.children("Please fill out this field.")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > textarea-control > textarea: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("classes on every part", async () => {
    const result = await parity({
      reference: (
        <CossField className="w-64" invalid>
          <CossFieldLabel className="cursor-pointer">Code</CossFieldLabel>
          <CossFieldControl className="border" placeholder="Code" />
          <CossFieldDescription className="text-sm">Six digits</CossFieldDescription>
          <CossFieldError className="font-medium" match>Enter the code</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true, described: true },
          view: (field) =>
            FieldRoot(h, field, { class: "w-64" }).children(
              FieldLabel(h, field, { class: "cursor-pointer" }).children("Code"),
              FieldControl(h, field).attrs({ class: "border", placeholder: "Code" }),
              FieldDescription(h, field, { class: "text-sm" }).children("Six digits"),
              FieldError(h, field, { class: "font-medium" })?.children("Enter the code")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("validated and valid, with an item", async () => {
    const result = await parity({
      // Base UI marks a field valid once it has validated its control, here when the control is left.
      reference: (
        <CossField validationMode="onBlur">
          <CossFieldLabel>Name</CossFieldLabel>
          <CossInput defaultValue="Ada" />
          <CossFieldItem className="gap-2">
            <span>Option</span>
          </CossFieldItem>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: false, filled: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Name"),
              Input(h, { element: field.control(h.input), props: { value: "Ada" } }),
              FieldItem(h, field, { class: "gap-2" }).children(h.span("Option"))
            )
        }),
      interact: (body) => {
        focusControl(body)
        body.querySelector<HTMLElement>("input")!.blur()
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("item", async () => {
    const result = await parity({
      reference: (
        <CossField disabled>
          <CossFieldItem className="gap-2">
            <span>Option</span>
          </CossFieldItem>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { disabled: true },
          view: (field) => FieldRoot(h, field).children(FieldItem(h, field, { class: "gap-2" }).children(h.span("Option")))
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a checkbox group drawn as a fieldset, each checkbox in its item's label", async () => {
    const result = await parity({
      reference: (
        <CossField className="gap-2" name="frameworks" render={(props) => <CossFieldset {...props} />}>
          <CossFieldsetLegend className="font-medium text-sm">Frameworks</CossFieldsetLegend>
          <CossCheckboxGroup defaultValue={["react"]}>
            {frameworks.map(([value, name]) => (
              <CossFieldItem key={value}>
                <CossFieldLabel>
                  <CossCheckbox value={value} /> {name}
                </CossFieldLabel>
              </CossFieldItem>
            ))}
          </CossCheckboxGroup>
        </CossField>
      ),
      effect: (h) =>
        Fieldset(h, {
          props: {},
          view: (fieldset) =>
            Field(h, {
              props: { filled: true },
              view: (field) =>
                FieldRoot(h, field, { class: "gap-2", element: fieldset.root(h.fieldset) }).children(
                  FieldsetLegend(h, fieldset, { class: "font-medium text-sm" }).children("Frameworks"),
                  CheckboxGroup(h, {
                    props: { value: ["react"] },
                    onEmit: ignore,
                    view: (checkboxGroup) =>
                      field.focusWithin(CheckboxGroupRoot(h, checkboxGroup)).children(
                        frameworks.map(([value, name]) =>
                          FieldItem(h, field).children(
                            FieldLabel(h, field, { for: null }).children(
                              Checkbox(h, { key: value, element: field.member(h.button), props: { value } }),
                              " ",
                              name
                            )
                          )
                        )
                      )
                  })
                )
            })
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // alignment that keeps the empty button where the empty span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[1] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[1] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[2] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[2] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[2] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[3] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[3] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[3] > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[1] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[1] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[1] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-filled "" is (absent)",
        "field > div > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[2] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[2] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[2] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[3] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[3] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[3] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("a radio group drawn as a fieldset, with a description", async () => {
    const result = await parity({
      reference: (
        <CossField className="gap-2" name="plan" render={(props) => <CossFieldset {...props} />}>
          <CossFieldsetLegend className="font-medium text-sm">Choose Plan</CossFieldsetLegend>
          <CossRadioGroup defaultValue="free">
            {plans.map(([value, name]) => (
              <CossFieldItem key={value}>
                <CossFieldLabel>
                  <CossRadio value={value} /> {name}
                </CossFieldLabel>
              </CossFieldItem>
            ))}
          </CossRadioGroup>
          <CossFieldDescription>Select the plan that fits your needs.</CossFieldDescription>
        </CossField>
      ),
      effect: (h) =>
        Fieldset(h, {
          props: {},
          view: (fieldset) =>
            Field(h, {
              props: { described: true, filled: true },
              view: (field) =>
                FieldRoot(h, field, { class: "gap-2", element: fieldset.root(h.fieldset) }).children(
                  FieldsetLegend(h, fieldset, { class: "font-medium text-sm" }).children("Choose Plan"),
                  RadioGroup(h, {
                    props: { value: "free", name: "plan", items: plans.map(([value]) => ({ value })) },
                    onEmit: { Picked: () => undefined },
                    view: (radioGroup) =>
                      field.focusWithin(RadioGroupRoot(h, radioGroup)).children(
                        plans.map(([value, name]) =>
                          FieldItem(h, field).children(
                            FieldLabel(h, field, { for: null }).children(
                              Radio(h, radioGroup, { element: field.member(h.button), value }),
                              " ",
                              name
                            )
                          )
                        )
                      )
                  }),
                  FieldDescription(h, field).children("Select the plan that fits your needs.")
                )
            })
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // alignment that keeps the empty button where the empty span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > radio-group > field-item[1] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[1] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[1] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[2] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[2] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[3] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[3] > field-label > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > radio-group: aria-describedby "@field-description" is (absent)",
        "field > radio-group: aria-labelledby "@fieldset-legend" is (absent)",
        "field > radio-group > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[1] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: data-composite-item-active "" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[1] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[1] > field-label > radio: tabindex "0" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: aria-hidden (absent) is "true"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-filled "" is (absent)",
        "field > radio-group > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[2] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[2] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[3] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[3] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: type (absent) is "button"",
      ]
    `)
  })

  for (const state of ["focused", "left"]) {
    // One snapshot for both states: the attribute that tells them apart gets one name.
    const attribute = state === "focused" ? "data-focused" : "data-touched"
    const named = (deviations: ReadonlyArray<string>) => deviations.map((line) => line.replace(attribute, "data-<state>"))
    const interact = async () => {
      await userEvent.tab()
      if (state === "left") document.querySelector<HTMLElement>("#after")!.focus()
    }

    it(`a checkbox group, ${state}`, async () => {
      const result = await parity({
        reference: (
          <div>
            <CossField name="frameworks">
              <CossCheckboxGroup aria-label="Frameworks" defaultValue={["react"]}>
                {frameworks.map(([value, name]) => (
                  <CossFieldItem key={value}>
                    <CossFieldLabel>
                      <CossCheckbox value={value} /> {name}
                    </CossFieldLabel>
                  </CossFieldItem>
                ))}
              </CossCheckboxGroup>
            </CossField>
            <button id="after" type="button">Next</button>
          </div>
        ),
        effect: (h) =>
          h.div.children(
            Field(h, {
              props: { filled: true },
              view: (field) =>
                FieldRoot(h, field).children(
                  CheckboxGroup(h, {
                    props: { value: ["react"] },
                    onEmit: ignore,
                    view: (checkboxGroup) =>
                      field.focusWithin(CheckboxGroupRoot(h, checkboxGroup)).attr("aria-label", "Frameworks").children(
                        frameworks.map(([value, name]) =>
                          FieldItem(h, field).children(
                            FieldLabel(h, field, { for: null }).children(
                              Checkbox(h, { key: value, element: field.member(h.button), props: { value } }),
                              " ",
                              name
                            )
                          )
                        )
                      )
                  })
                )
            }),
            h.button.attrs({ id: "after", type: "button" }).children("Next")
          ),
        interact
      })
      expect(result.design).toEqual([])
      // The <button> defaults, as in the fieldset case above.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div > field > div > field-item[1] > field-label > checkbox: appearance "none" is "button"",
          "div > field > div > field-item[1] > field-label > checkbox: text-align "start" is "center"",
          "div > field > div > field-item[1] > field-label > checkbox: vertical-align "baseline" is "1px"",
          "div > field > div > field-item[2] > field-label > checkbox: appearance "none" is "button"",
          "div > field > div > field-item[2] > field-label > checkbox: text-align "start" is "center"",
          "div > field > div > field-item[2] > field-label > checkbox: vertical-align "baseline" is "1px"",
          "div > field > div > field-item[3] > field-label > checkbox: appearance "none" is "button"",
          "div > field > div > field-item[3] > field-label > checkbox: text-align "start" is "center"",
          "div > field > div > field-item[3] > field-label > checkbox: vertical-align "baseline" is "1px"",
        ]
      `)
      expect(named(result.deviations)).toMatchInlineSnapshot(`
        [
          "div > field > div > field-item[1] > field-label: for "(missing)" is (absent)",
          "div > field > div > field-item[1] > field-label: id "(generated)" is (absent)",
          "div > field > div > field-item[1] > field-label > checkbox: tag <span> is <button>",
          "div > field > div > field-item[1] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
          "div > field > div > field-item[1] > field-label > checkbox: style cursor (absent) is "inherit"",
          "div > field > div > field-item[1] > field-label > checkbox: style vertical-align (absent) is "1px"",
          "div > field > div > field-item[1] > field-label > checkbox: tabindex "0" is (absent)",
          "div > field > div > field-item[1] > field-label > checkbox: type (absent) is "button"",
          "div > field > div > field-item[1] > field-label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
          "div > field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-filled "" is (absent)",
          "div > field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-<state> "" is (absent)",
          "div > field > div > field-item[2] > field-label: for "(missing)" is (absent)",
          "div > field > div > field-item[2] > field-label: id "(generated)" is (absent)",
          "div > field > div > field-item[2] > field-label > checkbox: tag <span> is <button>",
          "div > field > div > field-item[2] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
          "div > field > div > field-item[2] > field-label > checkbox: style cursor (absent) is "inherit"",
          "div > field > div > field-item[2] > field-label > checkbox: style vertical-align (absent) is "1px"",
          "div > field > div > field-item[2] > field-label > checkbox: tabindex "0" is (absent)",
          "div > field > div > field-item[2] > field-label > checkbox: type (absent) is "button"",
          "div > field > div > field-item[3] > field-label: for "(missing)" is (absent)",
          "div > field > div > field-item[3] > field-label: id "(generated)" is (absent)",
          "div > field > div > field-item[3] > field-label > checkbox: tag <span> is <button>",
          "div > field > div > field-item[3] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
          "div > field > div > field-item[3] > field-label > checkbox: style cursor (absent) is "inherit"",
          "div > field > div > field-item[3] > field-label > checkbox: style vertical-align (absent) is "1px"",
          "div > field > div > field-item[3] > field-label > checkbox: tabindex "0" is (absent)",
          "div > field > div > field-item[3] > field-label > checkbox: type (absent) is "button"",
        ]
      `)
    })

    it(`a radio group, ${state}`, async () => {
      const result = await parity({
        reference: (
          <div>
            <CossField name="plan">
              <CossRadioGroup aria-label="Plan" defaultValue="free">
                {plans.map(([value, name]) => (
                  <CossFieldItem key={value}>
                    <CossFieldLabel>
                      <CossRadio value={value} /> {name}
                    </CossFieldLabel>
                  </CossFieldItem>
                ))}
              </CossRadioGroup>
            </CossField>
            <button id="after" type="button">Next</button>
          </div>
        ),
        effect: (h) =>
          h.div.children(
            Field(h, {
              props: { filled: true },
              view: (field) =>
                FieldRoot(h, field).children(
                  RadioGroup(h, {
                    props: { value: "free", name: "plan", items: plans.map(([value]) => ({ value })) },
                    onEmit: { Picked: () => undefined },
                    view: (radioGroup) =>
                      field.focusWithin(RadioGroupRoot(h, radioGroup)).attr("aria-label", "Plan").children(
                        plans.map(([value, name]) =>
                          FieldItem(h, field).children(
                            FieldLabel(h, field, { for: null }).children(
                              Radio(h, radioGroup, { element: field.member(h.button), value }),
                              " ",
                              name
                            )
                          )
                        )
                      )
                  })
                )
            }),
            h.button.attrs({ id: "after", type: "button" }).children("Next")
          ),
        interact
      })
      expect(result.design).toEqual([])
      // The <button> defaults, as in the fieldset case above.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div > field > radio-group > field-item[1] > field-label > radio: appearance "none" is "button"",
          "div > field > radio-group > field-item[1] > field-label > radio: text-align "start" is "center"",
          "div > field > radio-group > field-item[1] > field-label > radio: vertical-align "baseline" is "1px"",
          "div > field > radio-group > field-item[2] > field-label > radio: appearance "none" is "button"",
          "div > field > radio-group > field-item[2] > field-label > radio: text-align "start" is "center"",
          "div > field > radio-group > field-item[2] > field-label > radio: vertical-align "baseline" is "1px"",
          "div > field > radio-group > field-item[3] > field-label > radio: appearance "none" is "button"",
          "div > field > radio-group > field-item[3] > field-label > radio: text-align "start" is "center"",
          "div > field > radio-group > field-item[3] > field-label > radio: vertical-align "baseline" is "1px"",
        ]
      `)
      expect(named(result.deviations)).toMatchInlineSnapshot(`
        [
          "div > field > radio-group > field-item[1] > field-label: for "(missing)" is (absent)",
          "div > field > radio-group > field-item[1] > field-label: id "(generated)" is (absent)",
          "div > field > radio-group > field-item[1] > field-label > radio: tag <span> is <button>",
          "div > field > radio-group > field-item[1] > field-label > radio: aria-labelledby "@field-label" is (absent)",
          "div > field > radio-group > field-item[1] > field-label > radio: data-composite-item-active "" is (absent)",
          "div > field > radio-group > field-item[1] > field-label > radio: id "(generated)" is (absent)",
          "div > field > radio-group > field-item[1] > field-label > radio: style cursor (absent) is "inherit"",
          "div > field > radio-group > field-item[1] > field-label > radio: style vertical-align (absent) is "1px"",
          "div > field > radio-group > field-item[1] > field-label > radio: tabindex "0" is (absent)",
          "div > field > radio-group > field-item[1] > field-label > radio: type (absent) is "button"",
          "div > field > radio-group > field-item[1] > field-label > radio > radio-indicator: aria-hidden (absent) is "true"",
          "div > field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-filled "" is (absent)",
          "div > field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-<state> "" is (absent)",
          "div > field > radio-group > field-item[2] > field-label: for "(missing)" is (absent)",
          "div > field > radio-group > field-item[2] > field-label: id "(generated)" is (absent)",
          "div > field > radio-group > field-item[2] > field-label > radio: tag <span> is <button>",
          "div > field > radio-group > field-item[2] > field-label > radio: aria-labelledby "@field-label" is (absent)",
          "div > field > radio-group > field-item[2] > field-label > radio: id "(generated)" is (absent)",
          "div > field > radio-group > field-item[2] > field-label > radio: style cursor (absent) is "inherit"",
          "div > field > radio-group > field-item[2] > field-label > radio: style vertical-align (absent) is "1px"",
          "div > field > radio-group > field-item[2] > field-label > radio: type (absent) is "button"",
          "div > field > radio-group > field-item[3] > field-label: for "(missing)" is (absent)",
          "div > field > radio-group > field-item[3] > field-label: id "(generated)" is (absent)",
          "div > field > radio-group > field-item[3] > field-label > radio: tag <span> is <button>",
          "div > field > radio-group > field-item[3] > field-label > radio: aria-labelledby "@field-label" is (absent)",
          "div > field > radio-group > field-item[3] > field-label > radio: id "(generated)" is (absent)",
          "div > field > radio-group > field-item[3] > field-label > radio: style cursor (absent) is "inherit"",
          "div > field > radio-group > field-item[3] > field-label > radio: style vertical-align (absent) is "1px"",
          "div > field > radio-group > field-item[3] > field-label > radio: type (absent) is "button"",
        ]
      `)
    })

    it(`a select, ${state}`, async () => {
      const items = frameworks.map(([value, label]) => ({ label, value }))
      const result = await parity({
        reference: (
          <div>
            <CossField name="framework">
              <CossFieldLabel>Framework</CossFieldLabel>
              <CossSelect defaultValue="react" items={items}>
                <CossSelectTrigger>
                  <CossSelectValue />
                </CossSelectTrigger>
                <CossSelectPopup>
                  {items.map(({ label, value }) => (
                    <CossSelectItem key={value} value={value}>{label}</CossSelectItem>
                  ))}
                </CossSelectPopup>
              </CossSelect>
            </CossField>
            <button id="after" type="button">Next</button>
          </div>
        ),
        effect: (h) =>
          h.div.children(
            Field(h, {
              props: { filled: true, id: "framework" },
              view: (field) =>
                Select(h, {
                  props: { ...selectDefaults, id: "framework", open: false, value: "react", items },
                  onEmit: () => undefined,
                  view: (select) =>
                    field.focusWithin(FieldRoot(h, field)).children(
                      FieldLabel(h, field).children("Framework"),
                      SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
                      SelectPopup(h, select)?.children(
                        items.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                      )
                    )
                })
            }),
            h.button.attrs({ id: "after", type: "button" }).children("Next")
          ),
        interact,
        // Once focused, the reference keeps an empty, hidden popup at the end of <body>.
        scope: "[data-slot=field]"
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > field > field-label: id "(generated)" is (absent)",
          "div > field > select-trigger: aria-labelledby "@field-label" is (absent)",
          "div > field > select-trigger > select-value: data-select-value (absent) is """,
        ]
      `)
    })

    it(`a combobox, its label clicked, ${state}`, async () => {
      const items = frameworks.map(([value, label]) => ({ label, value }))
      const result = await parity({
        reference: (
          <div>
            <CossField>
              <CossFieldLabel>Framework</CossFieldLabel>
              <CossCombobox items={items}>
                <CossComboboxInput placeholder="Select an item..." />
                <CossComboboxPopup>
                  <CossComboboxList>
                    {(item: (typeof items)[number]) => (
                      <CossComboboxItem key={item.value} value={item}>{item.label}</CossComboboxItem>
                    )}
                  </CossComboboxList>
                </CossComboboxPopup>
              </CossCombobox>
              <CossFieldDescription>Select an item.</CossFieldDescription>
            </CossField>
            <button id="after" type="button">Next</button>
          </div>
        ),
        effect: (h) =>
          h.div.children(
            Field(h, {
              props: { described: true },
              view: (field) =>
                Combobox(h, {
                  props: { ...comboboxDefaults, inputValue: "", items, open: false, value: null },
                  onEmit: () => undefined,
                  view: (combobox) =>
                    FieldRoot(h, field).children(
                      FieldLabel(h, field).children("Framework"),
                      ComboboxInput(h, combobox, { element: field.control(h.input) })
                        .attr("placeholder", "Select an item..."),
                      ComboboxPopup(h, combobox)?.children(
                        ComboboxList(h, combobox, {
                          children: combobox.items.map((item) =>
                            ComboboxItem(h, combobox, { value: item.value }).children(item.label)
                          )
                        })
                      ),
                      FieldDescription(h, field).children("Select an item.")
                    )
                })
            }),
            h.button.attrs({ id: "after", type: "button" }).children("Next")
          ),
        interact: async (body) => {
          await userEvent.click(body.querySelector("[data-slot=field-label]")!)
          expect(document.activeElement).toBe(body.querySelector("[data-slot=combobox-input]"))
          if (state === "left") document.querySelector<HTMLElement>("#after")!.focus()
        },
        scope: "[data-slot=field]"
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > field > field-label: id "(generated)" is (absent)",
          "div > field > combobox-input-group > input-control > combobox-input: aria-labelledby "@field-label" is (absent)",
          "div > field > combobox-input-group > combobox-trigger: aria-label (absent) is "Open popup"",
          "div > field > combobox-input-group > combobox-trigger: aria-labelledby "@field-label" is (absent)",
        ]
      `)
    })
  }

  it("one disabled item, and an item whose label points at its control", async () => {
    const result = await parity({
      reference: (
        <CossField>
          <CossFieldItem disabled>
            <CossFieldLabel>
              <input disabled type="checkbox" /> React
            </CossFieldLabel>
          </CossFieldItem>
          <CossFieldItem className="gap-2">
            <input id="vue" type="checkbox" />
            <CossFieldLabel htmlFor="vue">Vue</CossFieldLabel>
          </CossFieldItem>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          view: (field) =>
            FieldRoot(h, field).children(
              FieldItem(h, field, { disabled: true }).children(
                FieldLabel(h, field, { disabled: true, for: null }).children(
                  h.input.attrs({ disabled: "", type: "checkbox" }),
                  " React"
                )
              ),
              FieldItem(h, field, { class: "gap-2" }).children(
                h.input.attrs({ id: "vue", type: "checkbox" }),
                FieldLabel(h, field, { for: "vue" }).children("Vue")
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > field-item[2] > field-label: id "(generated)" is (absent)",
      ]
    `)
  })

  it("every part on an element of the caller's", async () => {
    const result = await parity({
      reference: (
        <CossField invalid render={<section className="p-1" />}>
          <CossFieldItem render={<span />}>
            <CossFieldLabel render={<label className="grow" />}>Code</CossFieldLabel>
          </CossFieldItem>
          <CossFieldControl />
          <CossFieldDescription render={<div />}>Six digits</CossFieldDescription>
          <CossFieldError match render={<p role="status" />}>Enter the code</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true, described: true },
          view: (field) =>
            FieldRoot(h, field, { element: h.section.class("p-1") }).children(
              FieldItem(h, field, { element: h.span }).children(
                FieldLabel(h, field, { element: h.label.class("grow") }).children("Code")
              ),
              FieldControl(h, field),
              FieldDescription(h, field, { element: h.div }).children("Six digits"),
              FieldError(h, field, { element: h.p.attr("role", "status") })?.children("Enter the code")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-item > field-label: for "(missing)" is "@input"",
        "field > field-item > field-label: id "(generated)" is (absent)",
      ]
    `)
  })

  for (const state of ["not validated", "invalid", "valid"] as const) {
    it(`what depends on its validity, ${state}`, async () => {
      const result = await parity({
        // The reference marks a field valid once it has validated its control, here when the control is left.
        reference: (
          <CossField invalid={state === "invalid" ? true : undefined} validationMode="onBlur">
            <CossFieldLabel>Email</CossFieldLabel>
            <CossInput defaultValue="ada@coss.com" type="email" />
            <CossFieldValidity>
              {({ validity }) => (
                <pre className="font-mono text-xs">{JSON.stringify(validity.valid)}</pre>
              )}
            </CossFieldValidity>
            <CossFieldError match={state === "invalid"}>Use another address.</CossFieldError>
          </CossField>
        ),
        effect: (h) =>
          Field(h, {
            props: { invalid: state === "not validated" ? undefined : state === "invalid", filled: true },
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Email"),
                Input(h, { element: field.control(h.input), props: { value: "ada@coss.com" } }).attr("type", "email"),
                FieldValidity(field, (validity) =>
                  h.pre.class("font-mono text-xs").children(JSON.stringify(validity.valid))),
                FieldError(h, field)?.children("Use another address.")
              )
          }),
        interact: (body) => {
          if (state !== "valid") return
          focusControl(body)
          body.querySelector<HTMLElement>("input")!.blur()
        }
      })
      expect(result.effectHtml).toContain({ "not validated": "null", invalid: "false", valid: "true" }[state])
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "field > field-label: id "(generated)" is (absent)",
          "field > input-control > input: aria-labelledby "@field-label" is (absent)",
        ]
      `)
    })
  }
})
