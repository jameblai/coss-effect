import { Checkbox } from "#ui/checkbox"
import { FieldLabel, FieldRoot } from "#ui/field"
import { Label } from "#ui/label"
import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import { Field as CossField, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Label as CossLabel } from "@coss/ui/components/label"
import { Field } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const textSizes = ["text-xs", "text-base", "text-lg/8", "text-3xl"]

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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("unchecked and disabled", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-label="Terms" disabled />,
      effect: (h) => Checkbox(h, { props: { disabled: true }, element: h.button.attr("aria-label", "Terms") })
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("indeterminate and disabled", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-label="All" disabled indeterminate />,
      effect: (h) =>
        Checkbox(h, { props: { indeterminate: true, disabled: true }, element: h.button.attr("aria-label", "All") })
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > checkbox: appearance "none" is "button"",
        "div > checkbox: text-align "start" is "center"",
        "div > checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > label > checkbox: appearance "none" is "button"",
        "form > label > checkbox: text-align "start" is "center"",
        "form > label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("invalid", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-invalid aria-label="Terms" />,
      effect: (h) => Checkbox(h, { element: h.button.attrs({ "aria-invalid": "true", "aria-label": "Terms" }) })
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("unchecked, focused, with a class", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-label="Terms" className="size-5 sm:size-5" />,
      effect: (h) => Checkbox(h, { class: "size-5 sm:size-5", element: h.button.attr("aria-label", "Terms") }),
      interact: focus
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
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
      effect: (h) => Label(h).children(Checkbox(h, { props: { readOnly: true, required: true } }), "Required")
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > field > field-label > checkbox: appearance "none" is "button"",
        "form > field > field-label > checkbox: text-align "start" is "center"",
        "form > field > field-label > checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > checkbox: appearance "none" is "button"",
        "field > field-label > checkbox: text-align "start" is "center"",
        "field > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("disabled in an invalid field", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossFieldLabel>
            <CossCheckbox disabled /> Accept terms
          </CossFieldLabel>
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > checkbox: appearance "none" is "button"",
        "field > field-label > checkbox: text-align "start" is "center"",
        "field > field-label > checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > checkbox: appearance "none" is "button"",
        "field > field-label > checkbox: text-align "start" is "center"",
        "field > field-label > checkbox: vertical-align "baseline" is "1px"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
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
  })

  it("in a table cell", async () => {
    const result = await parity({
      reference: (
        <table>
          <tbody>
            <tr>
              <td>
                <CossCheckbox />
              </td>
              <td>Row</td>
            </tr>
          </tbody>
        </table>
      ),
      effect: (h) => h.table.children(h.tbody.children(h.tr.children(h.td.children(Checkbox(h)), h.td.children("Row"))))
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "table > tbody > tr > td[1] > checkbox: appearance "none" is "button"",
        "table > tbody > tr > td[1] > checkbox: text-align "start" is "center"",
        "table > tbody > tr > td[1] > checkbox: vertical-align "baseline" is "1px"",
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
      effect: (h) => h.div.children(Checkbox(h, { class: "cursor-help align-middle" }), " Help")
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > checkbox: appearance "none" is "button"",
        "div > checkbox: text-align "start" is "center"",
      ]
    `)
  })

  it("a cursor and an alignment of the caller's behind a variant, on lines of text", async () => {
    const result = await parity({
      reference: (
        <div className="cursor-pointer">
          <p>
            <CossCheckbox className="hover:cursor-help sm:cursor-crosshair" /> Screen
          </p>
          <p>
            <CossCheckbox className="sm:align-middle" /> Aligned
          </p>
          <p>
            <CossCheckbox className="data-unchecked:cursor-zoom-in" /> Unchecked
          </p>
          <p>
            <CossCheckbox className="data-unchecked:cursor-zoom-in" defaultChecked /> Checked
          </p>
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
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
        Label(h, {
          class:
            "flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50"
        }).children(
          Checkbox(h, { props: { checked: true } }),
          h.p.children("Enable notifications")
        ),
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=checkbox]")!)
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it.each(textSizes)("beside a label, on a line of text, in a row and in a field, in %s", async (size) => {
    const result = await parity({
      reference: (
        <div className={size}>
          <p>
            <CossCheckbox /> <label>On a line</label> <CossCheckbox defaultChecked />
          </p>
          <div className="flex items-center gap-2">
            <CossCheckbox />
            <label>In a row</label>
          </div>
          <div className="flex items-baseline gap-2">
            <CossCheckbox />
            <label>On the baseline</label>
          </div>
          <CossField>
            <CossFieldLabel className={size}>
              <CossCheckbox />In a field
            </CossFieldLabel>
          </CossField>
        </div>
      ),
      effect: (h) =>
        h.div.class(size).children(
          h.p.children(
            Checkbox(h, { key: "line" }),
            " ",
            h.label.children("On a line"),
            " ",
            Checkbox(h, { key: "checked", props: { checked: true } })
          ),
          h.div.class("flex items-center gap-2").children(
            Checkbox(h, { key: "row" }),
            h.label.children("In a row")
          ),
          h.div.class("flex items-baseline gap-2").children(
            Checkbox(h, { key: "baseline" }),
            h.label.children("On the baseline")
          ),
          Field(h, {
            props: {},
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field, { class: size }).children(
                  Checkbox(h, { element: field.control(h.button) }),
                  "In a field"
                )
              )
          })
        )
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > p > checkbox[1]: appearance "none" is "button"",
        "div > p > checkbox[1]: text-align "start" is "center"",
        "div > p > checkbox[1]: vertical-align "baseline" is "1px"",
        "div > p > checkbox[2]: appearance "none" is "button"",
        "div > p > checkbox[2]: text-align "start" is "center"",
        "div > p > checkbox[2]: vertical-align "baseline" is "1px"",
        "div > div[1] > checkbox: appearance "none" is "button"",
        "div > div[1] > checkbox: text-align "start" is "center"",
        "div > div[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > div[2] > checkbox: appearance "none" is "button"",
        "div > div[2] > checkbox: text-align "start" is "center"",
        "div > div[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > field > field-label > checkbox: appearance "none" is "button"",
        "div > field > field-label > checkbox: text-align "start" is "center"",
        "div > field > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("in text styled another way", async () => {
    const result = await parity({
      reference: (
        <div className="cursor-help whitespace-nowrap text-right font-mono text-destructive uppercase leading-10">
          <CossCheckbox defaultChecked /> <CossCheckbox indeterminate /> <CossCheckbox /> Terms
        </div>
      ),
      effect: (h) =>
        h.div.class("cursor-help whitespace-nowrap text-right font-mono text-destructive uppercase leading-10")
          .children(
            Checkbox(h, { key: "checked", props: { checked: true } }),
            " ",
            Checkbox(h, { key: "mixed", props: { indeterminate: true } }),
            " ",
            Checkbox(h, { key: "unchecked" }),
            " Terms"
          )
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > checkbox[1]: appearance "none" is "button"",
        "div > checkbox[1]: text-align "right" is "center"",
        "div > checkbox[1]: text-transform "uppercase" is "none"",
        "div > checkbox[1]: vertical-align "baseline" is "1px"",
        "div > checkbox[2]: appearance "none" is "button"",
        "div > checkbox[2]: text-align "right" is "center"",
        "div > checkbox[2]: text-transform "uppercase" is "none"",
        "div > checkbox[2]: vertical-align "baseline" is "1px"",
        "div > checkbox[3]: appearance "none" is "button"",
        "div > checkbox[3]: text-align "right" is "center"",
        "div > checkbox[3]: text-transform "uppercase" is "none"",
        "div > checkbox[3]: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("hovered, unchecked", async () => {
    const result = await parity({
      reference: (
        <CossLabel className="cursor-pointer">
          <CossCheckbox />Terms
        </CossLabel>
      ),
      effect: (h) => Label(h, { class: "cursor-pointer" }).children(Checkbox(h), "Terms"),
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=checkbox]")!)
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("checked, focused", async () => {
    const result = await parity({
      reference: (
        <CossLabel>
          <CossCheckbox defaultChecked />Terms
        </CossLabel>
      ),
      effect: (h) => Label(h).children(Checkbox(h, { props: { checked: true } }), "Terms"),
      interact: focus
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > checkbox: appearance "none" is "button"",
        "label > checkbox: text-align "start" is "center"",
        "label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("invalid and disabled, by hand", async () => {
    const result = await parity({
      reference: <CossCheckbox aria-invalid aria-label="Terms" disabled />,
      effect: (h) =>
        Checkbox(h, {
          props: { disabled: true },
          element: h.button.attrs({ "aria-invalid": "true", "aria-label": "Terms" })
        })
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "checkbox: appearance "none" is "button"",
        "checkbox: text-align "start" is "center"",
        "checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  /** Runs a case on a dark page. */
  const dark = async (run: () => Promise<Awaited<ReturnType<typeof parity>>>) => {
    document.documentElement.classList.add("dark")
    try {
      return await run()
    } finally {
      document.documentElement.classList.remove("dark")
    }
  }

  it("every state, dark", async () => {
    const result = await dark(() =>
      parity({
        reference: (
          <div className="flex gap-4 bg-background p-4">
            <CossCheckbox />
            <CossCheckbox defaultChecked />
            <CossCheckbox indeterminate />
            <CossCheckbox disabled />
            <CossCheckbox defaultChecked disabled />
            <CossCheckbox aria-invalid />
          </div>
        ),
        effect: (h) =>
          h.div.class("flex gap-4 bg-background p-4").children(
            Checkbox(h, { key: "unchecked" }),
            Checkbox(h, { key: "checked", props: { checked: true } }),
            Checkbox(h, { key: "mixed", props: { indeterminate: true } }),
            Checkbox(h, { key: "disabled", props: { disabled: true } }),
            Checkbox(h, { key: "locked", props: { checked: true, disabled: true } }),
            Checkbox(h, { key: "invalid", element: h.button.attr("aria-invalid", "true") })
          )
      })
    )
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > checkbox[1]: appearance "none" is "button"",
        "div > checkbox[1]: text-align "start" is "center"",
        "div > checkbox[1]: vertical-align "baseline" is "1px"",
        "div > checkbox[2]: appearance "none" is "button"",
        "div > checkbox[2]: text-align "start" is "center"",
        "div > checkbox[2]: vertical-align "baseline" is "1px"",
        "div > checkbox[3]: appearance "none" is "button"",
        "div > checkbox[3]: text-align "start" is "center"",
        "div > checkbox[3]: vertical-align "baseline" is "1px"",
        "div > checkbox[4]: appearance "none" is "button"",
        "div > checkbox[4]: text-align "start" is "center"",
        "div > checkbox[4]: vertical-align "baseline" is "1px"",
        "div > checkbox[5]: appearance "none" is "button"",
        "div > checkbox[5]: text-align "start" is "center"",
        "div > checkbox[5]: vertical-align "baseline" is "1px"",
        "div > checkbox[6]: appearance "none" is "button"",
        "div > checkbox[6]: text-align "start" is "center"",
        "div > checkbox[6]: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("invalid, focused, dark", async () => {
    const result = await dark(() =>
      parity({
        reference: (
          <div className="bg-background p-4">
            <CossCheckbox aria-invalid />
          </div>
        ),
        effect: (h) =>
          h.div.class("bg-background p-4").children(Checkbox(h, { element: h.button.attr("aria-invalid", "true") })),
        interact: focus
      })
    )
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > checkbox: appearance "none" is "button"",
        "div > checkbox: text-align "start" is "center"",
        "div > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })

  it("in an invalid field, enabled and disabled, dark", async () => {
    const result = await dark(() =>
      parity({
        reference: (
          <div className="flex gap-4 bg-background p-4">
            {[false, true].map((disabled) => (
              <CossField invalid key={String(disabled)}>
                <CossFieldLabel>
                  <CossCheckbox disabled={disabled} /> Terms
                </CossFieldLabel>
              </CossField>
            ))}
          </div>
        ),
        effect: (h) =>
          h.div.class("flex gap-4 bg-background p-4").children(
            [false, true].map((disabled) =>
              Field(h, {
                key: String(disabled),
                props: { invalid: true },
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children(
                      Checkbox(h, { props: { disabled }, element: field.control(h.button) }),
                      " Terms"
                    )
                  )
              })
            )
          )
      })
    )
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button, and the class that sets its box where
    // the span's is on a line of text. The disabled box keeps the colour of an invalid ring, and can't show one.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > field[1] > field-label > checkbox: appearance "none" is "button"",
        "div > field[1] > field-label > checkbox: text-align "start" is "center"",
        "div > field[1] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "div > field[2] > field-label > checkbox: appearance "none" is "button"",
        "div > field[2] > field-label > checkbox: text-align "start" is "center"",
        "div > field[2] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "div > field[2] > field-label > checkbox: --tw-ring-color "oklch(55.6% 0 none)" is "color-mix(in oklab, color-mix(\\n    in srgb,\\n    oklch(63.7% 0.237 25.331) 90%,\\n    #fff\\n  ) 24%, transparent)"",
      ]
    `)
  })
})
