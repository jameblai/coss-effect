import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { comboboxDefaults, ComboboxInput } from "#ui/combobox"
import { FieldDescription, FieldError, FieldItem, FieldLabel, FieldLegend, FieldRoot } from "#ui/field"
import { FieldsetLegend } from "#ui/fieldset"
import { Input } from "#ui/input"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { selectDefaults, SelectLabel, SelectTrigger, SelectValue } from "#ui/select"
import { Textarea } from "#ui/textarea"
import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import { CheckboxGroup as CossCheckboxGroup } from "@coss/ui/components/checkbox-group"
import { Combobox as CossCombobox, ComboboxInput as CossComboboxInput } from "@coss/ui/components/combobox"
import {
  Field as CossField,
  FieldControl as CossFieldControl,
  FieldDescription as CossFieldDescription,
  FieldError as CossFieldError,
  FieldItem as CossFieldItem,
  FieldLabel as CossFieldLabel,
  FieldValidity as CossFieldValidity
} from "@coss/ui/components/field"
import { Fieldset as CossFieldset, FieldsetLegend as CossFieldsetLegend } from "@coss/ui/components/fieldset"
import { Input as CossInput } from "@coss/ui/components/input"
import { Radio as CossRadio, RadioGroup as CossRadioGroup } from "@coss/ui/components/radio-group"
import {
  Select as CossSelect,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import { Textarea as CossTextarea } from "@coss/ui/components/textarea"
import { CheckboxGroup, Combobox, Field, Fieldset, RadioGroup, Select } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const frameworks = [["react", "React"], ["vue", "Vue"], ["svelte", "Svelte"]] as const
const plans = [["free", "Free"], ["pro", "Pro"], ["enterprise", "Enterprise"]] as const
const ignore = { Updated: () => undefined }

const focusControl = (body: HTMLElement) => body.querySelector<HTMLElement>("input, textarea")!.focus()

// An `invalid` root alone doesn't show a Base UI error: it waits for the control's own validity. `match`
// shows it, as the kit's error shows while the field is invalid.
describe("field", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
              field.control(h.input).attrs({ class: "border", placeholder: "Code" }),
              FieldDescription(h, field, { class: "text-sm" }).children("Six digits"),
              FieldError(h, field, { class: "font-medium" })?.children("Enter the code")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
              FieldItem(h, { class: "gap-2" }).children(h.span("Option"))
            )
        }),
      interact: (body) => {
        focusControl(body)
        body.querySelector<HTMLElement>("input")!.blur()
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
          view: (field) => FieldRoot(h, field).children(FieldItem(h, { class: "gap-2" }).children(h.span("Option")))
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
                          FieldItem(h).children(
                            FieldLabel(h, field).attr("for", undefined).children(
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
    expect(result.pixels).toEqual([])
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
  })

  it("a radio group under a legend, with a description", async () => {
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
        Field(h, {
          props: { described: true, filled: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLegend(h, field, { class: "text-sm sm:text-sm" }).children("Choose Plan"),
              RadioGroup(h, {
                props: { value: "free", name: "plan", items: plans.map(([value]) => ({ value })) },
                onEmit: { Picked: () => undefined },
                view: (radioGroup) =>
                  field.group(RadioGroupRoot(h, radioGroup)).children(
                    plans.map(([value, name]) =>
                      FieldItem(h).children(
                        FieldLabel(h, field).attr("for", undefined).children(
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
    expect(result.pixels).toEqual([])
    // coss draws a <fieldset>, which has a smallest width and an isolated direction of its own. For the rest, the
    // kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where the
    // span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field: min-inline-size, min-width "min-content" is "0px"",
        "field: unicode-bidi "normal" is "isolate"",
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
  })

  for (const state of ["focused", "left"]) {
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
                          FieldItem(h).children(
                            FieldLabel(h, field).attr("for", undefined).children(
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
      expect(result.pixels).toEqual([])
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
                          FieldItem(h).children(
                            FieldLabel(h, field).attr("for", undefined).children(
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
      expect(result.pixels).toEqual([])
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
    })
  }

  it("a select, focused", async () => {
    const items = frameworks.map(([value, label]) => ({ label, value }))
    const result = await parity({
      reference: (
        <CossField>
          <CossFieldLabel>Framework</CossFieldLabel>
          <CossSelect defaultValue="react" items={items}>
            <CossSelectTrigger>
              <CossSelectValue />
            </CossSelectTrigger>
          </CossSelect>
          <CossFieldDescription>This is an optional field</CossFieldDescription>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { described: true, filled: true },
          view: (field) =>
            Select(h, {
              props: { ...selectDefaults, items, open: false, value: "react" },
              onEmit: () => undefined,
              view: (select) =>
                field.focusWithin(FieldRoot(h, field)).children(
                  SelectLabel(h, select).children("Framework"),
                  SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
                  FieldDescription(h, field).children("This is an optional field")
                )
            })
        }),
      interact: () => userEvent.tab()
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a combobox, its label clicked", async () => {
    const items = frameworks.map(([value, label]) => ({ label, value }))
    const result = await parity({
      reference: (
        <CossField>
          <CossFieldLabel>Framework</CossFieldLabel>
          <CossCombobox items={items}>
            <CossComboboxInput placeholder="Select an item..." />
          </CossCombobox>
          <CossFieldDescription>Select an item.</CossFieldDescription>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { described: true },
          view: (field) =>
            Combobox(h, {
              props: { ...comboboxDefaults, inputValue: "", items, open: false, value: null },
              onEmit: () => undefined,
              view: (combobox) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Framework"),
                  ComboboxInput(h, combobox, { element: field.control(h.input) }).attr(
                    "placeholder",
                    "Select an item..."
                  ),
                  FieldDescription(h, field).children("Select an item.")
                )
            })
        }),
      interact: async (body) => {
        await userEvent.click(body.querySelector("[data-slot=field-label]")!)
        expect(document.activeElement).toBe(body.querySelector("[data-slot=combobox-input]"))
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a checkbox in a row with its label", async () => {
    const result = await parity({
      reference: (
        <CossField>
          <div className="flex items-center gap-2">
            <CossCheckbox />
            <CossFieldLabel className="cursor-pointer">Subscribe to newsletter</CossFieldLabel>
          </div>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          view: (field) =>
            FieldRoot(h, field).children(
              h.div.class("flex items-center gap-2").children(
                Checkbox(h, { element: field.control(h.button) }),
                FieldLabel(h, field, { class: "cursor-pointer" }).children("Subscribe to newsletter")
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    // The <button> defaults, as in the fieldset case above.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > div > checkbox: appearance "none" is "button"",
        "field > div > checkbox: text-align "start" is "center"",
        "field > div > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  // What the design's validity part gives its children, the field's own parts have.
  for (const state of ["not validated", "invalid", "valid"] as const) {
    it(`markup that depends on its validity, ${state}`, async () => {
      const result = await parity({
        // The reference marks a field valid once it has validated its control, here when the control is left.
        reference: (
          <CossField invalid={state === "invalid" ? true : undefined} validationMode="onBlur">
            <CossFieldLabel>Email</CossFieldLabel>
            <CossInput defaultValue="ada@coss.com" type="email" />
            <CossFieldValidity>
              {({ validity }) => (
                <p className="text-xs">
                  {validity.valid === null ? "Not checked" : validity.valid ? "Looks good" : "Not this one"}
                </p>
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
                h.p.class("text-xs").children(
                  field.invalid ? "Not this one" : field.valid ? "Looks good" : "Not checked"
                ),
                FieldError(h, field)?.children("Use another address.")
              )
          }),
        interact: (body) => {
          if (state !== "valid") return
          focusControl(body)
          body.querySelector<HTMLElement>("input")!.blur()
        }
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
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
              FieldItem(h, { disabled: true }).children(
                FieldLabel(h, field).attr("for", undefined).children(
                  h.input.attrs({ disabled: "", type: "checkbox" }),
                  " React"
                )
              ),
              FieldItem(h, { class: "gap-2" }).children(
                h.input.attrs({ id: "vue", type: "checkbox" }),
                FieldLabel(h, field).attr("for", "vue").children("Vue")
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const state of ["invalid", "disabled"] as const) {
    it(`${state}, dark`, async () => {
      document.documentElement.classList.add("dark")
      const result = await parity({
        reference: (
          <CossField disabled={state === "disabled"} invalid={state === "invalid"}>
            <CossFieldLabel>Email</CossFieldLabel>
            <CossInput disabled={state === "disabled"} placeholder="Enter your email" type="email" />
            <CossFieldDescription>We never share it.</CossFieldDescription>
            <CossFieldError match={state === "invalid"}>Please enter a valid email address.</CossFieldError>
          </CossField>
        ),
        effect: (h) =>
          Field(h, {
            props: { described: true, disabled: state === "disabled", invalid: state === "invalid" },
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Email"),
                Input(h, { element: field.control(h.input) }).attrs({ placeholder: "Enter your email", type: "email" }),
                FieldDescription(h, field).children("We never share it."),
                FieldError(h, field)?.children("Please enter a valid email address.")
              )
          })
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }
})
