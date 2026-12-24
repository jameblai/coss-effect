import { Field as CossField, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Label as CossLabel } from "@coss/ui/components/label"
import { Field } from "effect/ui/kit"
import { Switch as CossSwitch } from "@coss/ui/components/switch"
import { afterEach, describe, expect, it } from "vitest"
import { cdp } from "vitest/browser"
import { FieldLabel, FieldRoot } from "#ui/field"
import { Label } from "#ui/label"
import { Switch } from "#ui/switch"
import { parity } from "../support/parity.tsx"


const focus = (body: HTMLElement) => {
  ;(body.querySelector("[data-slot=switch]") as HTMLElement).focus()
}

const mouse = (type: "mouseMoved" | "mousePressed" | "mouseReleased", x: number, y: number): Promise<unknown> =>
  cdp().send("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    button: type === "mouseMoved" ? "none" : "left",
    buttons: type === "mousePressed" ? 1 : 0,
    clickCount: type === "mouseMoved" ? 0 : 1
  })

/** Presses the middle of an element and keeps the button down, having let go of the other side's. */
const hold = (selector: string) => async (body: HTMLElement) => {
  await mouse("mouseReleased", 2, 700)
  const element = body.querySelector(selector)!
  const rect = element.getBoundingClientRect()
  await mouse("mouseMoved", rect.left + rect.width / 2, rect.top + rect.height / 2)
  await mouse("mousePressed", rect.left + rect.width / 2, rect.top + rect.height / 2)
  await expect.poll(() => element.matches(":active")).toBe(true)
}

describe("switch", () => {
  afterEach(() => mouse("mouseReleased", 2, 700))

  it("off, in a label", async () => {
    const result = await parity({
      reference: (
        <CossLabel>
          <CossSwitch />
          Marketing emails
        </CossLabel>
      ),
      effect: (h) => Label(h).children(Switch(h), "Marketing emails")
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > switch: tag <span> is <button>",
        "label > switch: aria-labelledby "@label" is (absent)",
        "label > switch: id "(generated)" is (absent)",
        "label > switch: style cursor (absent) is "inherit"",
        "label > switch: tabindex "0" is (absent)",
        "label > switch: type (absent) is "button"",
        "label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: (
        <CossLabel>
          <CossSwitch disabled />
          Marketing emails
        </CossLabel>
      ),
      effect: (h) => Label(h).children(Switch(h, { props: { disabled: true } }), "Marketing emails")
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > switch: tag <span> is <button>",
        "label > switch: aria-disabled "true" is (absent)",
        "label > switch: aria-labelledby "@label" is (absent)",
        "label > switch: disabled (absent) is """,
        "label > switch: id "(generated)" is (absent)",
        "label > switch: tabindex "-1" is (absent)",
        "label > switch: type (absent) is "button"",
        "label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("on and disabled", async () => {
    const result = await parity({
      reference: <CossSwitch aria-label="Wi-Fi" checked disabled />,
      effect: (h) => Switch(h, { props: { checked: true, disabled: true } }).attr("aria-label", "Wi-Fi")
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "switch: appearance "none" is "button"",
        "switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "switch: tag <span> is <button>",
        "switch: aria-disabled "true" is (absent)",
        "switch: disabled (absent) is """,
        "switch: id "(generated)" is (absent)",
        "switch: tabindex "-1" is (absent)",
        "switch: type (absent) is "button"",
        "switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("on, with an id a label points at, and a description", async () => {
    const result = await parity({
      reference: (
        <div className="flex items-start gap-2">
          <CossSwitch defaultChecked id="marketing" />
          <div className="flex flex-col gap-1">
            <CossLabel htmlFor="marketing">Marketing emails</CossLabel>
            <p className="text-muted-foreground text-xs">By enabling marketing emails, you agree to receive emails.</p>
          </div>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex items-start gap-2").children(
          Switch(h, { props: { checked: true } }).attr("id", "marketing"),
          h.div.class("flex flex-col gap-1").children(
            Label(h).attr("for", "marketing").children("Marketing emails"),
            h.p.class("text-muted-foreground text-xs").children(
              "By enabling marketing emails, you agree to receive emails."
            )
          )
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > switch: appearance "none" is "button"",
        "div > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > switch: tag <span> is <button>",
        "div > switch: aria-labelledby "@label" is (absent)",
        "div > switch: style cursor (absent) is "inherit"",
        "div > switch: tabindex "0" is (absent)",
        "div > switch: type (absent) is "button"",
        "div > switch > switch-thumb: aria-hidden (absent) is "true"",
        "div > div > label: for "(missing)" is "@switch"",
        "div > div > label: id "(generated)" is (absent)",
      ]
    `)
  })

  it("on, smaller thumb by class, in a card label", async () => {
    const card =
      "flex items-center gap-6 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50"
    const result = await parity({
      reference: (
        <CossLabel className={card} htmlFor="notifications">
          <div className="flex flex-col gap-1">
            <p>Enable notifications</p>
            <p className="text-muted-foreground text-xs">You can enable or disable notifications at any time.</p>
          </div>
          <CossSwitch
            className="[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]"
            defaultChecked
            id="notifications"
          />
        </CossLabel>
      ),
      effect: (h) =>
        Label(h, { class: card }).attr("for", "notifications").children(
          h.div.class("flex flex-col gap-1").children(
            h.p.children("Enable notifications"),
            h.p.class("text-muted-foreground text-xs").children("You can enable or disable notifications at any time.")
          ),
          Switch(h, {
            props: { checked: true },
            class: "[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]"
          }).attr("id", "notifications")
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: for "(missing)" is "@switch"",
        "label: id "(generated)" is (absent)",
        "label > switch: tag <span> is <button>",
        "label > switch: aria-labelledby "@label" is (absent)",
        "label > switch: style cursor (absent) is "inherit"",
        "label > switch: tabindex "0" is (absent)",
        "label > switch: type (absent) is "button"",
        "label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("named, for a form", async () => {
    const result = await parity({
      reference: (
        <form>
          <CossLabel>
            <CossSwitch defaultChecked name="marketing" />
            Enable marketing emails
          </CossLabel>
        </form>
      ),
      effect: (h) =>
        h.form.children(
          Label(h).children(Switch(h, { props: { checked: true, name: "marketing" } }), "Enable marketing emails")
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > label > switch: appearance "none" is "button"",
        "form > label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "form > label: id "(generated)" is (absent)",
        "form > label > switch: tag <span> is <button>",
        "form > label > switch: aria-labelledby "@label" is (absent)",
        "form > label > switch: id "(generated)" is (absent)",
        "form > label > switch: style cursor (absent) is "inherit"",
        "form > label > switch: tabindex "0" is (absent)",
        "form > label > switch: type (absent) is "button"",
        "form > label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("required and read-only", async () => {
    const result = await parity({
      reference: (
        <CossLabel>
          <CossSwitch readOnly required />
          Required
        </CossLabel>
      ),
      effect: (h) => Label(h).children(Switch(h, { props: { readOnly: true, required: true } }), "Required"),
      // The kit draws a required switch inside a `display: contents` span, next to the native checkbox it validates.
      unwrap: { effect: ["[data-slot=label] > span:has(> [data-slot=switch])"] }
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <span> (unwrapped by "[data-slot=label] > span:has(> [data-slot=switch])")",
        "label: id "(generated)" is (absent)",
        "label > switch: tag <span> is <button>",
        "label > switch: aria-labelledby "@label" is (absent)",
        "label > switch: id "(generated)" is (absent)",
        "label > switch: style cursor (absent) is "inherit"",
        "label > switch: tabindex "0" is (absent)",
        "label > switch: type (absent) is "button"",
        "label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("aria-label and a smaller thumb, focused", async () => {
    const result = await parity({
      reference: (
        <CossSwitch
          aria-label="Notifications"
          className="[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]"
        />
      ),
      effect: (h) =>
        Switch(h, { class: "[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]" }).attr(
          "aria-label",
          "Notifications"
        ),
      interact: focus
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "switch: appearance "none" is "button"",
        "switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "switch: tag <span> is <button>",
        "switch: id "(generated)" is (absent)",
        "switch: style cursor (absent) is "inherit"",
        "switch: tabindex "0" is (absent)",
        "switch: type (absent) is "button"",
        "switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("in a field, named", async () => {
    const result = await parity({
      reference: (
        <form>
          <CossField name="marketing">
            <CossFieldLabel>
              <CossSwitch defaultChecked name="marketing" />
              Enable marketing emails
            </CossFieldLabel>
          </CossField>
        </form>
      ),
      effect: (h) =>
        h.form.children(
          Field(h, {
            // The caller says the field holds a value, as Base UI does for a switch that is on.
            props: { filled: true },
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children(
                  Switch(h, { props: { checked: true, name: "marketing" }, element: field.control(h.button) }),
                  "Enable marketing emails"
                )
              )
          })
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > field > field-label > switch: appearance "none" is "button"",
        "form > field > field-label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "form > field > field-label: for "(missing)" is "@switch"",
        "form > field > field-label: id "(generated)" is (absent)",
        "form > field > field-label > switch: tag <span> is <button>",
        "form > field > field-label > switch: aria-labelledby "@field-label" is (absent)",
        "form > field > field-label > switch: style cursor (absent) is "inherit"",
        "form > field > field-label > switch: tabindex "0" is (absent)",
        "form > field > field-label > switch: type (absent) is "button"",
        "form > field > field-label > switch > switch-thumb: aria-hidden (absent) is "true"",
        "form > field > field-label > switch > switch-thumb: data-filled "" is (absent)",
      ]
    `)
  })

  it("disabled in an invalid field", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossFieldLabel><CossSwitch disabled /> Accept terms</CossFieldLabel>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children(
                Switch(h, { props: { disabled: true }, element: field.control(h.button) }),
                " Accept terms"
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > switch: appearance "none" is "button"",
        "field > field-label > switch: text-align "start" is "center"",
      ]
    `)
    // The control points at the field's error, which this field doesn't draw.
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: for "(missing)" is "@switch"",
        "field > field-label: id "(generated)" is (absent)",
        "field > field-label > switch: tag <span> is <button>",
        "field > field-label > switch: aria-describedby (absent) is "(missing)"",
        "field > field-label > switch: aria-disabled "true" is (absent)",
        "field > field-label > switch: aria-labelledby "@field-label" is (absent)",
        "field > field-label > switch: disabled (absent) is """,
        "field > field-label > switch: tabindex "-1" is (absent)",
        "field > field-label > switch: type (absent) is "button"",
        "field > field-label > switch > switch-thumb: aria-hidden (absent) is "true"",
        "field > field-label > switch > switch-thumb: data-invalid "" is (absent)",
      ]
    `)
  })

  it("in a disabled field", async () => {
    const result = await parity({
      reference: (
        <CossField disabled>
          <CossFieldLabel>
            <CossSwitch />
            Enable marketing emails
          </CossFieldLabel>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { disabled: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children(
                Switch(h, { props: { disabled: field.disabled }, element: field.control(h.button) }),
                "Enable marketing emails"
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > switch: appearance "none" is "button"",
        "field > field-label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: for "(missing)" is "@switch"",
        "field > field-label: id "(generated)" is (absent)",
        "field > field-label > switch: tag <span> is <button>",
        "field > field-label > switch: aria-disabled "true" is (absent)",
        "field > field-label > switch: aria-labelledby "@field-label" is (absent)",
        "field > field-label > switch: disabled (absent) is """,
        "field > field-label > switch: tabindex "-1" is (absent)",
        "field > field-label > switch: type (absent) is "button"",
        "field > field-label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("a cursor of the caller's behind a variant", async () => {
    const result = await parity({
      reference: (
        <CossLabel className="cursor-pointer">
          <CossSwitch className="data-unchecked:cursor-zoom-in" />
          <CossSwitch className="data-unchecked:cursor-zoom-in" defaultChecked />
        </CossLabel>
      ),
      effect: (h) =>
        Label(h, { class: "cursor-pointer" }).children(
          Switch(h, { class: "data-unchecked:cursor-zoom-in" }),
          Switch(h, { class: "data-unchecked:cursor-zoom-in", props: { checked: true } })
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch[1]: appearance "none" is "button"",
        "label > switch[1]: text-align "start" is "center"",
        "label > switch[2]: appearance "none" is "button"",
        "label > switch[2]: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > switch[1]: tag <span> is <button>",
        "label > switch[1]: aria-labelledby "@label" is (absent)",
        "label > switch[1]: id "(generated)" is (absent)",
        "label > switch[1]: tabindex "0" is (absent)",
        "label > switch[1]: type (absent) is "button"",
        "label > switch[1] > switch-thumb: aria-hidden (absent) is "true"",
        "label > switch[2]: tag <span> is <button>",
        "label > switch[2]: aria-labelledby "@label" is (absent)",
        "label > switch[2]: id "(generated)" is (absent)",
        "label > switch[2]: style cursor (absent) is "inherit"",
        "label > switch[2]: tabindex "0" is (absent)",
        "label > switch[2]: type (absent) is "button"",
        "label > switch[2] > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("held down, off", async () => {
    const scales: Array<string> = []
    const result = await parity({
      reference: (
        <CossLabel>
          <CossSwitch />
          Marketing emails
        </CossLabel>
      ),
      effect: (h) =>
        Label(h).children(Switch(h), "Marketing emails"),
      interact: async (body) => {
        await hold("[data-slot=switch]")(body)
        scales.push(getComputedStyle(body.querySelector("[data-slot=switch-thumb]")!).scale)
      }
    })
    expect(scales).toEqual(["1.1 1", "1.1 1"])
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > switch: tag <span> is <button>",
        "label > switch: aria-labelledby "@label" is (absent)",
        "label > switch: id "(generated)" is (absent)",
        "label > switch: style cursor (absent) is "inherit"",
        "label > switch: tabindex "0" is (absent)",
        "label > switch: type (absent) is "button"",
        "label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("held down, on", async () => {
    const scales: Array<string> = []
    const result = await parity({
      reference: (
        <CossLabel>
          <CossSwitch defaultChecked />
          Marketing emails
        </CossLabel>
      ),
      effect: (h) =>
        Label(h).children(Switch(h, { props: { checked: true } }), "Marketing emails"),
      interact: async (body) => {
        await hold("[data-slot=switch]")(body)
        scales.push(getComputedStyle(body.querySelector("[data-slot=switch-thumb]")!).scale)
      }
    })
    expect(scales).toEqual(["1.1 1", "1.1 1"])
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > switch: tag <span> is <button>",
        "label > switch: aria-labelledby "@label" is (absent)",
        "label > switch: id "(generated)" is (absent)",
        "label > switch: style cursor (absent) is "inherit"",
        "label > switch: tabindex "0" is (absent)",
        "label > switch: type (absent) is "button"",
        "label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("held down through its label", async () => {
    const scales: Array<string> = []
    const result = await parity({
      reference: (
        <CossLabel>
          <CossSwitch defaultChecked />
          Marketing emails
        </CossLabel>
      ),
      effect: (h) =>
        Label(h).children(Switch(h, { props: { checked: true } }), "Marketing emails"),
      interact: async (body) => {
        await hold("[data-slot=label]")(body)
        scales.push(getComputedStyle(body.querySelector("[data-slot=switch-thumb]")!).scale)
      }
    })
    expect(scales).toEqual(["1.1 1", "1.1 1"])
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > switch: tag <span> is <button>",
        "label > switch: aria-labelledby "@label" is (absent)",
        "label > switch: id "(generated)" is (absent)",
        "label > switch: style cursor (absent) is "inherit"",
        "label > switch: tabindex "0" is (absent)",
        "label > switch: type (absent) is "button"",
        "label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("held down through its label, disabled", async () => {
    const scales: Array<string> = []
    const result = await parity({
      reference: (
        <CossLabel>
          <CossSwitch disabled />
          Marketing emails
        </CossLabel>
      ),
      effect: (h) =>
        Label(h).children(Switch(h, { props: { disabled: true } }), "Marketing emails"),
      interact: async (body) => {
        await hold("[data-slot=label]")(body)
        scales.push(getComputedStyle(body.querySelector("[data-slot=switch-thumb]")!).scale)
      }
    })
    expect(scales).toEqual(["none", "none"])
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "label: id "(generated)" is (absent)",
        "label > switch: tag <span> is <button>",
        "label > switch: aria-disabled "true" is (absent)",
        "label > switch: aria-labelledby "@label" is (absent)",
        "label > switch: disabled (absent) is """,
        "label > switch: id "(generated)" is (absent)",
        "label > switch: tabindex "-1" is (absent)",
        "label > switch: type (absent) is "button"",
        "label > switch > switch-thumb: aria-hidden (absent) is "true"",
      ]
    `)
  })
})
