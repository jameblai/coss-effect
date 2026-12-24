import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import { Field as CossField, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Label as CossLabel } from "@coss/ui/components/label"
import { Field } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Checkbox } from "#ui/checkbox"
import { FieldLabel, FieldRoot } from "#ui/field"
import { Label } from "#ui/label"
import { parity } from "../support/parity.tsx"


const focus = (body: HTMLElement) => {
  ;(body.querySelector("[data-slot=checkbox]") as HTMLElement).focus()
}

describe("checkbox", () => {
  it("unchecked, in a label", async () => {
    const result = await parity({
      reference: (
        <CossLabel>
          <CossCheckbox />
          Accept terms and conditions
        </CossLabel>
      ),
      effect: (h) => Label(h).children(Checkbox(h), "Accept terms and conditions")
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > checkbox: tag <span> is <button>",
        "label > checkbox: aria-labelledby "@label" is (absent)",
        "label > checkbox: id "(generated)" is (absent)",
        "label > checkbox: style cursor (absent) is "inherit"",
        "label > checkbox: style vertical-align (absent) is "1px"",
        "label > checkbox: tabindex "0" is (absent)",
        "label > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("checked", async () => {
    const result = await parity({
      reference: (
        <CossLabel>
          <CossCheckbox checked />
          Accept terms and conditions
        </CossLabel>
      ),
      effect: (h) => Label(h).children(Checkbox(h, { props: { checked: true } }), "Accept terms and conditions")
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > checkbox: tag <span> is <button>",
        "label > checkbox: aria-labelledby "@label" is (absent)",
        "label > checkbox: id "(generated)" is (absent)",
        "label > checkbox: style cursor (absent) is "inherit"",
        "label > checkbox: style vertical-align (absent) is "1px"",
        "label > checkbox: tabindex "0" is (absent)",
        "label > checkbox: type (absent) is "button"",
        "label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("checked and disabled", async () => {
    const result = await parity({
      reference: (
        <CossLabel>
          <CossCheckbox defaultChecked disabled />
          Accept terms and conditions
        </CossLabel>
      ),
      effect: (h) =>
        Label(h).children(Checkbox(h, { props: { checked: true, disabled: true } }), "Accept terms and conditions")
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > checkbox: tag <span> is <button>",
        "label > checkbox: aria-disabled "true" is (absent)",
        "label > checkbox: aria-labelledby "@label" is (absent)",
        "label > checkbox: disabled (absent) is """,
        "label > checkbox: id "(generated)" is (absent)",
        "label > checkbox: style vertical-align (absent) is "1px"",
        "label > checkbox: tabindex "-1" is (absent)",
        "label > checkbox: type (absent) is "button"",
        "label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("unchecked and disabled", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-label="Terms" disabled />,
      effect: (h) => Checkbox(h, { props: { disabled: true }, element: h.button.attr("aria-label", "Terms") })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "checkbox: tag <span> is <button>",
        "checkbox: aria-disabled "true" is (absent)",
        "checkbox: disabled (absent) is """,
        "checkbox: id "(generated)" is (absent)",
        "checkbox: style vertical-align (absent) is "1px"",
        "checkbox: tabindex "-1" is (absent)",
        "checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("indeterminate", async () => {
    const result = await parity({
      reference: (
        <CossLabel>
          <CossCheckbox indeterminate />
          Select all
        </CossLabel>
      ),
      effect: (h) => Label(h).children(Checkbox(h, { props: { indeterminate: true } }), "Select all")
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > checkbox: tag <span> is <button>",
        "label > checkbox: aria-labelledby "@label" is (absent)",
        "label > checkbox: id "(generated)" is (absent)",
        "label > checkbox: style cursor (absent) is "inherit"",
        "label > checkbox: style vertical-align (absent) is "1px"",
        "label > checkbox: tabindex "0" is (absent)",
        "label > checkbox: type (absent) is "button"",
        "label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("indeterminate and disabled", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-label="All" disabled indeterminate />,
      effect: (h) =>
        Checkbox(h, { props: { indeterminate: true, disabled: true }, element: h.button.attr("aria-label", "All") })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "checkbox: tag <span> is <button>",
        "checkbox: aria-disabled "true" is (absent)",
        "checkbox: disabled (absent) is """,
        "checkbox: id "(generated)" is (absent)",
        "checkbox: style vertical-align (absent) is "1px"",
        "checkbox: tabindex "-1" is (absent)",
        "checkbox: type (absent) is "button"",
        "checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("checked, with an id a label points at, and a description", async () => {
    const result = await parity({
      reference: (
        <div className="flex items-start gap-2">
          <CossCheckbox defaultChecked id="terms" />
          <div className="flex flex-col gap-1">
            <CossLabel htmlFor="terms">Accept terms and conditions</CossLabel>
            <p className="text-muted-foreground text-xs">
              By clicking this checkbox, you agree to the terms and conditions.
            </p>
          </div>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex items-start gap-2").children(
          Checkbox(h, { props: { checked: true, id: "terms" } }),
          h.div.class("flex flex-col gap-1").children(
            Label(h).attr("for", "terms").children("Accept terms and conditions"),
            h.p.class("text-muted-foreground text-xs").children(
              "By clicking this checkbox, you agree to the terms and conditions."
            )
          )
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > checkbox: appearance "none" is "button"",
        "div > checkbox: text-align "start" is "center"",
        "div > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > checkbox: tag <span> is <button>",
        "div > checkbox: aria-labelledby "@label" is (absent)",
        "div > checkbox: style cursor (absent) is "inherit"",
        "div > checkbox: style vertical-align (absent) is "1px"",
        "div > checkbox: tabindex "0" is (absent)",
        "div > checkbox: type (absent) is "button"",
        "div > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > div > label: for "(missing)" is "@checkbox"",
        "div > div > label: id "(generated)" is (absent)",
      ]
    `)
  })

  it("checked, in a card label", async () => {
    const card =
      "flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50"
    const result = await parity({
      reference: (
        <CossLabel className={card}>
          <CossCheckbox defaultChecked />
          <div className="flex flex-col gap-1">
            <p>Enable notifications</p>
            <p className="text-muted-foreground text-xs">You can enable or disable notifications at any time.</p>
          </div>
        </CossLabel>
      ),
      effect: (h) =>
        Label(h, { class: card }).children(
          Checkbox(h, { props: { checked: true } }),
          h.div.class("flex flex-col gap-1").children(
            h.p.children("Enable notifications"),
            h.p.class("text-muted-foreground text-xs").children("You can enable or disable notifications at any time.")
          )
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > checkbox: tag <span> is <button>",
        "label > checkbox: aria-labelledby "@label" is (absent)",
        "label > checkbox: id "(generated)" is (absent)",
        "label > checkbox: style cursor (absent) is "inherit"",
        "label > checkbox: style vertical-align (absent) is "1px"",
        "label > checkbox: tabindex "0" is (absent)",
        "label > checkbox: type (absent) is "button"",
        "label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("named with a value, for a form", async () => {
    const result = await parity({
      reference: (
        <form>
          <CossLabel>
            <CossCheckbox defaultChecked name="terms" value="yes" />
            Accept terms and conditions
          </CossLabel>
        </form>
      ),
      effect: (h) =>
        h.form.children(
          Label(h).children(
            Checkbox(h, { props: { checked: true, name: "terms", value: "yes" } }),
            "Accept terms and conditions"
          )
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > label > checkbox: appearance "none" is "button"",
        "form > label > checkbox: text-align "start" is "center"",
        "form > label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "form > label: id "(generated)" is (absent)",
        "form > label > checkbox: tag <span> is <button>",
        "form > label > checkbox: aria-labelledby "@label" is (absent)",
        "form > label > checkbox: id "(generated)" is (absent)",
        "form > label > checkbox: style cursor (absent) is "inherit"",
        "form > label > checkbox: style vertical-align (absent) is "1px"",
        "form > label > checkbox: tabindex "0" is (absent)",
        "form > label > checkbox: type (absent) is "button"",
        "form > label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("invalid", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-invalid aria-label="Terms" />,
      effect: (h) => Checkbox(h, { element: h.button.attrs({ "aria-invalid": "true", "aria-label": "Terms" }) })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "checkbox: tag <span> is <button>",
        "checkbox: id "(generated)" is (absent)",
        "checkbox: style cursor (absent) is "inherit"",
        "checkbox: style vertical-align (absent) is "1px"",
        "checkbox: tabindex "0" is (absent)",
        "checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("invalid and checked, focused", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-invalid aria-label="Terms" checked />,
      effect: (h) =>
        Checkbox(h, {
          props: { checked: true },
          element: h.button.attrs({ "aria-invalid": "true", "aria-label": "Terms" })
        }),
      interact: focus
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "checkbox: tag <span> is <button>",
        "checkbox: id "(generated)" is (absent)",
        "checkbox: style cursor (absent) is "inherit"",
        "checkbox: style vertical-align (absent) is "1px"",
        "checkbox: tabindex "0" is (absent)",
        "checkbox: type (absent) is "button"",
        "checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("unchecked, focused, with a class", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-label="Terms" className="size-5 sm:size-5" />,
      effect: (h) => Checkbox(h, { class: "size-5 sm:size-5", element: h.button.attr("aria-label", "Terms") }),
      interact: focus
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "checkbox: tag <span> is <button>",
        "checkbox: id "(generated)" is (absent)",
        "checkbox: style cursor (absent) is "inherit"",
        "checkbox: style vertical-align (absent) is "1px"",
        "checkbox: tabindex "0" is (absent)",
        "checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("required and read-only", async () => {
    const result = await parity({
      reference: (
        <CossLabel>
          <CossCheckbox readOnly required />
          Required
        </CossLabel>
      ),
      effect: (h) => Label(h).children(Checkbox(h, { props: { readOnly: true, required: true } }), "Required"),
      // The kit draws a required checkbox inside a `display: contents` span, next to the native checkbox it validates.
      unwrap: { effect: ["[data-slot=label] > span:has(> [data-slot=checkbox])"] }
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <span> (unwrapped by "[data-slot=label] > span:has(> [data-slot=checkbox])")",
        "label: id "(generated)" is (absent)",
        "label > checkbox: tag <span> is <button>",
        "label > checkbox: aria-labelledby "@label" is (absent)",
        "label > checkbox: id "(generated)" is (absent)",
        "label > checkbox: style cursor (absent) is "inherit"",
        "label > checkbox: style vertical-align (absent) is "1px"",
        "label > checkbox: tabindex "0" is (absent)",
        "label > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("in a field, named with a value", async () => {
    const result = await parity({
      reference: (
        <form>
          <CossField name="terms">
            <CossFieldLabel>
              <CossCheckbox defaultChecked value="yes" />
              Accept terms and conditions
            </CossFieldLabel>
          </CossField>
        </form>
      ),
      effect: (h) =>
        h.form.children(
          Field(h, {
            // The caller says the field holds a value, as Base UI does for a ticked checkbox.
            props: { filled: true },
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children(
                  Checkbox(h, {
                    props: { checked: true, name: "terms", value: "yes" },
                    element: field.control(h.button)
                  }),
                  "Accept terms and conditions"
                )
              )
          })
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > field > field-label > checkbox: appearance "none" is "button"",
        "form > field > field-label > checkbox: text-align "start" is "center"",
        "form > field > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "form > field > field-label: for "(missing)" is "@checkbox"",
        "form > field > field-label: id "(generated)" is (absent)",
        "form > field > field-label > checkbox: tag <span> is <button>",
        "form > field > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "form > field > field-label > checkbox: style cursor (absent) is "inherit"",
        "form > field > field-label > checkbox: style vertical-align (absent) is "1px"",
        "form > field > field-label > checkbox: tabindex "0" is (absent)",
        "form > field > field-label > checkbox: type (absent) is "button"",
        "form > field > field-label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "form > field > field-label > checkbox > checkbox-indicator: data-filled "" is (absent)",
      ]
    `)
  })

  it("in an invalid field", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossFieldLabel>
            <CossCheckbox />
            Accept terms and conditions
          </CossFieldLabel>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children(
                Checkbox(h, { element: field.control(h.button) }),
                "Accept terms and conditions"
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > checkbox: appearance "none" is "button"",
        "field > field-label > checkbox: text-align "start" is "center"",
        "field > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: for "(missing)" is "@checkbox"",
        "field > field-label: id "(generated)" is (absent)",
        "field > field-label > checkbox: tag <span> is <button>",
        "field > field-label > checkbox: aria-describedby (absent) is "(missing)"",
        "field > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > field-label > checkbox: tabindex "0" is (absent)",
        "field > field-label > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("disabled in an invalid field", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossFieldLabel><CossCheckbox disabled /> Accept terms</CossFieldLabel>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children(
                Checkbox(h, { props: { disabled: true }, element: field.control(h.button) }),
                " Accept terms"
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > checkbox: appearance "none" is "button"",
        "field > field-label > checkbox: text-align "start" is "center"",
        "field > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    // The control points at the field's error, which this field doesn't draw.
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: for "(missing)" is "@checkbox"",
        "field > field-label: id "(generated)" is (absent)",
        "field > field-label > checkbox: tag <span> is <button>",
        "field > field-label > checkbox: aria-describedby (absent) is "(missing)"",
        "field > field-label > checkbox: aria-disabled "true" is (absent)",
        "field > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > field-label > checkbox: disabled (absent) is """,
        "field > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > field-label > checkbox: tabindex "-1" is (absent)",
        "field > field-label > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("in a disabled field, checked", async () => {
    const result = await parity({
      reference: (
        <CossField disabled>
          <CossFieldLabel>
            <CossCheckbox defaultChecked />
            Accept terms and conditions
          </CossFieldLabel>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { disabled: true, filled: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children(
                Checkbox(h, { props: { checked: true, disabled: field.disabled }, element: field.control(h.button) }),
                "Accept terms and conditions"
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > checkbox: appearance "none" is "button"",
        "field > field-label > checkbox: text-align "start" is "center"",
        "field > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: for "(missing)" is "@checkbox"",
        "field > field-label: id "(generated)" is (absent)",
        "field > field-label > checkbox: tag <span> is <button>",
        "field > field-label > checkbox: aria-disabled "true" is (absent)",
        "field > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > field-label > checkbox: disabled (absent) is """,
        "field > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > field-label > checkbox: tabindex "-1" is (absent)",
        "field > field-label > checkbox: type (absent) is "button"",
        "field > field-label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "field > field-label > checkbox > checkbox-indicator: data-filled "" is (absent)",
      ]
    `)
  })

  it("on a line of text, in a label with a pointer", async () => {
    const result = await parity({
      reference: (
        <div>
          <label className="block cursor-pointer">
            <CossCheckbox defaultChecked /> Accept terms
          </label>
          <label className="block cursor-pointer">
            <CossCheckbox /> Accept marketing
          </label>
          <label className="block cursor-pointer">
            <CossCheckbox disabled /> Accept everything
          </label>
        </div>
      ),
      effect: (h) =>
        h.div.children(
          h.label.class("block cursor-pointer").children(
            Checkbox(h, { key: "terms", props: { checked: true } }),
            " Accept terms"
          ),
          h.label.class("block cursor-pointer").children(Checkbox(h, { key: "marketing" }), " Accept marketing"),
          h.label.class("block cursor-pointer").children(
            Checkbox(h, { key: "all", props: { disabled: true } }),
            " Accept everything"
          )
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: appearance "none" is "button"",
        "div > label[1] > checkbox: text-align "start" is "center"",
        "div > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[2] > checkbox: appearance "none" is "button"",
        "div > label[2] > checkbox: text-align "start" is "center"",
        "div > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[3] > checkbox: appearance "none" is "button"",
        "div > label[3] > checkbox: text-align "start" is "center"",
        "div > label[3] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > label[1]: id "(generated)" is (absent)",
        "div > label[1] > checkbox: tag <span> is <button>",
        "div > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div > label[1] > checkbox: id "(generated)" is (absent)",
        "div > label[1] > checkbox: style cursor (absent) is "inherit"",
        "div > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[1] > checkbox: tabindex "0" is (absent)",
        "div > label[1] > checkbox: type (absent) is "button"",
        "div > label[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[2]: id "(generated)" is (absent)",
        "div > label[2] > checkbox: tag <span> is <button>",
        "div > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div > label[2] > checkbox: id "(generated)" is (absent)",
        "div > label[2] > checkbox: style cursor (absent) is "inherit"",
        "div > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[2] > checkbox: tabindex "0" is (absent)",
        "div > label[2] > checkbox: type (absent) is "button"",
        "div > label[3]: id "(generated)" is (absent)",
        "div > label[3] > checkbox: tag <span> is <button>",
        "div > label[3] > checkbox: aria-disabled "true" is (absent)",
        "div > label[3] > checkbox: aria-labelledby "@label[3]" is (absent)",
        "div > label[3] > checkbox: disabled (absent) is """,
        "div > label[3] > checkbox: id "(generated)" is (absent)",
        "div > label[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[3] > checkbox: tabindex "-1" is (absent)",
        "div > label[3] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("in a table cell", async () => {
    const result = await parity({
      reference: (
        <table>
          <tbody>
            <tr>
              <td><CossCheckbox /></td>
              <td>Row</td>
            </tr>
          </tbody>
        </table>
      ),
      effect: (h) =>
        h.table.children(h.tbody.children(h.tr.children(h.td.children(Checkbox(h)), h.td.children("Row"))))
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "table > tbody > tr > td[1] > checkbox: appearance "none" is "button"",
        "table > tbody > tr > td[1] > checkbox: text-align "start" is "center"",
        "table > tbody > tr > td[1] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "table > tbody > tr > td[1] > checkbox: tag <span> is <button>",
        "table > tbody > tr > td[1] > checkbox: id "(generated)" is (absent)",
        "table > tbody > tr > td[1] > checkbox: style cursor (absent) is "inherit"",
        "table > tbody > tr > td[1] > checkbox: style vertical-align (absent) is "1px"",
        "table > tbody > tr > td[1] > checkbox: tabindex "0" is (absent)",
        "table > tbody > tr > td[1] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("a cursor and an alignment of the caller's", async () => {
    const result = await parity({
      reference: (
        <div>
          <CossCheckbox className="cursor-help align-middle" /> Help
        </div>
      ),
      effect: (h) =>
        h.div.children(Checkbox(h, { class: "cursor-help align-middle" }), " Help")
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > checkbox: appearance "none" is "button"",
        "div > checkbox: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > checkbox: tag <span> is <button>",
        "div > checkbox: id "(generated)" is (absent)",
        "div > checkbox: tabindex "0" is (absent)",
        "div > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("a cursor and an alignment of the caller's behind a variant, on lines of text", async () => {
    const result = await parity({
      reference: (
        <div className="cursor-pointer">
          <p><CossCheckbox className="hover:cursor-help sm:cursor-crosshair" /> Screen</p>
          <p><CossCheckbox className="sm:align-middle" /> Aligned</p>
          <p><CossCheckbox className="data-unchecked:cursor-zoom-in" /> Unchecked</p>
          <p><CossCheckbox className="data-unchecked:cursor-zoom-in" defaultChecked /> Checked</p>
        </div>
      ),
      effect: (h) =>
        h.div.class("cursor-pointer").children(
          h.p.children(Checkbox(h, { key: "screen", class: "hover:cursor-help sm:cursor-crosshair" }), " Screen"),
          h.p.children(Checkbox(h, { key: "aligned", class: "sm:align-middle" }), " Aligned"),
          h.p.children(Checkbox(h, { key: "unchecked", class: "data-unchecked:cursor-zoom-in" }), " Unchecked"),
          h.p.children(
            Checkbox(h, { key: "checked", class: "data-unchecked:cursor-zoom-in", props: { checked: true } }),
            " Checked"
          )
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > p[1] > checkbox: appearance "none" is "button"",
        "div > p[1] > checkbox: text-align "start" is "center"",
        "div > p[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > p[2] > checkbox: appearance "none" is "button"",
        "div > p[2] > checkbox: text-align "start" is "center"",
        "div > p[3] > checkbox: appearance "none" is "button"",
        "div > p[3] > checkbox: text-align "start" is "center"",
        "div > p[3] > checkbox: vertical-align "baseline" is "1px"",
        "div > p[4] > checkbox: appearance "none" is "button"",
        "div > p[4] > checkbox: text-align "start" is "center"",
        "div > p[4] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > p[1] > checkbox: tag <span> is <button>",
        "div > p[1] > checkbox: id "(generated)" is (absent)",
        "div > p[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > p[1] > checkbox: tabindex "0" is (absent)",
        "div > p[1] > checkbox: type (absent) is "button"",
        "div > p[2] > checkbox: tag <span> is <button>",
        "div > p[2] > checkbox: id "(generated)" is (absent)",
        "div > p[2] > checkbox: style cursor (absent) is "inherit"",
        "div > p[2] > checkbox: tabindex "0" is (absent)",
        "div > p[2] > checkbox: type (absent) is "button"",
        "div > p[3] > checkbox: tag <span> is <button>",
        "div > p[3] > checkbox: id "(generated)" is (absent)",
        "div > p[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > p[3] > checkbox: tabindex "0" is (absent)",
        "div > p[3] > checkbox: type (absent) is "button"",
        "div > p[4] > checkbox: tag <span> is <button>",
        "div > p[4] > checkbox: id "(generated)" is (absent)",
        "div > p[4] > checkbox: style cursor (absent) is "inherit"",
        "div > p[4] > checkbox: style vertical-align (absent) is "1px"",
        "div > p[4] > checkbox: tabindex "0" is (absent)",
        "div > p[4] > checkbox: type (absent) is "button"",
        "div > p[4] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("other borders and paddings, on lines of text", async () => {
    const classes = ["border-2", "border-0", "p-0.5", "border-b-4 pb-1"]
    const result = await parity({
      reference: <div>{classes.map((name) => <p key={name}><CossCheckbox className={name} /> {name}</p>)}</div>,
      effect: (h) =>
        h.div.children(classes.map((name) => h.p.key(name).children(Checkbox(h, { key: name, class: name }), " ", name)))
    })
    // No box differs: the lift is the bottom border and padding of each.
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > p[1] > checkbox: appearance "none" is "button"",
        "div > p[1] > checkbox: text-align "start" is "center"",
        "div > p[1] > checkbox: vertical-align "baseline" is "2px"",
        "div > p[2] > checkbox: appearance "none" is "button"",
        "div > p[2] > checkbox: text-align "start" is "center"",
        "div > p[2] > checkbox: vertical-align "baseline" is "0px"",
        "div > p[3] > checkbox: appearance "none" is "button"",
        "div > p[3] > checkbox: text-align "start" is "center"",
        "div > p[3] > checkbox: vertical-align "baseline" is "3px"",
        "div > p[4] > checkbox: appearance "none" is "button"",
        "div > p[4] > checkbox: text-align "start" is "center"",
        "div > p[4] > checkbox: vertical-align "baseline" is "8px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > p[1] > checkbox: tag <span> is <button>",
        "div > p[1] > checkbox: id "(generated)" is (absent)",
        "div > p[1] > checkbox: style cursor (absent) is "inherit"",
        "div > p[1] > checkbox: style vertical-align (absent) is "2px"",
        "div > p[1] > checkbox: tabindex "0" is (absent)",
        "div > p[1] > checkbox: type (absent) is "button"",
        "div > p[2] > checkbox: tag <span> is <button>",
        "div > p[2] > checkbox: id "(generated)" is (absent)",
        "div > p[2] > checkbox: style cursor (absent) is "inherit"",
        "div > p[2] > checkbox: style vertical-align (absent) is "0px"",
        "div > p[2] > checkbox: tabindex "0" is (absent)",
        "div > p[2] > checkbox: type (absent) is "button"",
        "div > p[3] > checkbox: tag <span> is <button>",
        "div > p[3] > checkbox: id "(generated)" is (absent)",
        "div > p[3] > checkbox: style cursor (absent) is "inherit"",
        "div > p[3] > checkbox: style vertical-align (absent) is "3px"",
        "div > p[3] > checkbox: tabindex "0" is (absent)",
        "div > p[3] > checkbox: type (absent) is "button"",
        "div > p[4] > checkbox: tag <span> is <button>",
        "div > p[4] > checkbox: id "(generated)" is (absent)",
        "div > p[4] > checkbox: style cursor (absent) is "inherit"",
        "div > p[4] > checkbox: style vertical-align (absent) is "8px"",
        "div > p[4] > checkbox: tabindex "0" is (absent)",
        "div > p[4] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("hovered, in a card label", async () => {
    const result = await parity({
      reference: (
        <CossLabel className="flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50">
          <CossCheckbox defaultChecked />
          <p>Enable notifications</p>
        </CossLabel>
      ),
      effect: (h) =>
        Label(h, { class: "flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50" }).children(
          Checkbox(h, { props: { checked: true } }),
          h.p.children("Enable notifications")
        ),
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=checkbox]")!)
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > checkbox: tag <span> is <button>",
        "label > checkbox: aria-labelledby "@label" is (absent)",
        "label > checkbox: id "(generated)" is (absent)",
        "label > checkbox: style cursor (absent) is "inherit"",
        "label > checkbox: style vertical-align (absent) is "1px"",
        "label > checkbox: tabindex "0" is (absent)",
        "label > checkbox: type (absent) is "button"",
        "label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })
})
