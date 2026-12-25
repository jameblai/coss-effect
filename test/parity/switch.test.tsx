import { FieldLabel, FieldRoot } from "#ui/field"
import { Label } from "#ui/label"
import { Switch } from "#ui/switch"
import { Field as CossField, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Label as CossLabel } from "@coss/ui/components/label"
import { Switch as CossSwitch } from "@coss/ui/components/switch"
import { Field } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const textSizes = ["text-xs", "text-base", "text-lg/8", "text-3xl"]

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
      effect: (h) => Label(h).children(Switch(h, { props: { checked: false } }), "Marketing emails")
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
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
      effect: (h) => Label(h).children(Switch(h, { props: { checked: false, disabled: true } }), "Marketing emails")
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
  })

  it("on and disabled", async () => {
    const result = await parity({
      reference: <CossSwitch aria-label="Wi-Fi" checked disabled />,
      effect: (h) => Switch(h, { props: { checked: true, disabled: true } }).attr("aria-label", "Wi-Fi")
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "switch: appearance "none" is "button"",
        "switch: text-align "start" is "center"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > switch: appearance "none" is "button"",
        "div > switch: text-align "start" is "center"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > label > switch: appearance "none" is "button"",
        "form > label > switch: text-align "start" is "center"",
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
      effect: (h) =>
        Label(h).children(Switch(h, { props: { checked: false, readOnly: true, required: true } }), "Required")
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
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
        Switch(h, { props: { checked: false }, class: "[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]" })
          .attr(
            "aria-label",
            "Notifications"
          ),
      interact: focus
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "switch: appearance "none" is "button"",
        "switch: text-align "start" is "center"",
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
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > field > field-label > switch: appearance "none" is "button"",
        "form > field > field-label > switch: text-align "start" is "center"",
      ]
    `)
  })

  it("disabled in an invalid field", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossFieldLabel>
            <CossSwitch disabled /> Accept terms
          </CossFieldLabel>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children(
                Switch(h, { props: { checked: false, disabled: true }, element: field.control(h.button) }),
                " Accept terms"
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > switch: appearance "none" is "button"",
        "field > field-label > switch: text-align "start" is "center"",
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
                Switch(h, { props: { checked: false, disabled: field.disabled }, element: field.control(h.button) }),
                "Enable marketing emails"
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > field-label > switch: appearance "none" is "button"",
        "field > field-label > switch: text-align "start" is "center"",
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
          Switch(h, { props: { checked: false }, class: "data-unchecked:cursor-zoom-in" }),
          Switch(h, { class: "data-unchecked:cursor-zoom-in", props: { checked: true } })
        )
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch[1]: appearance "none" is "button"",
        "label > switch[1]: text-align "start" is "center"",
        "label > switch[2]: appearance "none" is "button"",
        "label > switch[2]: text-align "start" is "center"",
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
      effect: (h) => Label(h).children(Switch(h, { props: { checked: false } }), "Marketing emails"),
      interact: async (body) => {
        await hold("[data-slot=switch]")(body)
        scales.push(getComputedStyle(body.querySelector("[data-slot=switch-thumb]")!).scale)
      }
    })
    expect(scales).toEqual(["1.1 1", "1.1 1"])
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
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
      effect: (h) => Label(h).children(Switch(h, { props: { checked: true } }), "Marketing emails"),
      interact: async (body) => {
        await hold("[data-slot=switch]")(body)
        scales.push(getComputedStyle(body.querySelector("[data-slot=switch-thumb]")!).scale)
      }
    })
    expect(scales).toEqual(["1.1 1", "1.1 1"])
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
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
      effect: (h) => Label(h).children(Switch(h, { props: { checked: true } }), "Marketing emails"),
      interact: async (body) => {
        await hold("[data-slot=label]")(body)
        scales.push(getComputedStyle(body.querySelector("[data-slot=switch-thumb]")!).scale)
      }
    })
    expect(scales).toEqual(["1.1 1", "1.1 1"])
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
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
      effect: (h) => Label(h).children(Switch(h, { props: { checked: false, disabled: true } }), "Marketing emails"),
      interact: async (body) => {
        await hold("[data-slot=label]")(body)
        scales.push(getComputedStyle(body.querySelector("[data-slot=switch-thumb]")!).scale)
      }
    })
    expect(scales).toEqual(["none", "none"])
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "start" is "center"",
      ]
    `)
  })

  it.each(textSizes)("beside a label, on a line of text, in a row and in a field, in %s", async (size) => {
    const result = await parity({
      reference: (
        <div className={size}>
          <p>
            <CossSwitch /> <label>On a line</label> <CossSwitch defaultChecked />
          </p>
          <div className="flex items-center gap-2">
            <CossSwitch />
            <label>In a row</label>
          </div>
          <div className="flex items-baseline gap-2">
            <CossSwitch />
            <label>On the baseline</label>
          </div>
          <CossField>
            <CossFieldLabel className={size}>
              <CossSwitch />In a field
            </CossFieldLabel>
          </CossField>
        </div>
      ),
      effect: (h) => {
        const off = { props: { checked: false } }
        return h.div.class(size).children(
          h.p.children(
            Switch(h, off),
            " ",
            h.label.children("On a line"),
            " ",
            Switch(h, { props: { checked: true } })
          ),
          h.div.class("flex items-center gap-2").children(Switch(h, off), h.label.children("In a row")),
          h.div.class("flex items-baseline gap-2").children(Switch(h, off), h.label.children("On the baseline")),
          Field(h, {
            props: {},
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field, { class: size }).children(
                  Switch(h, { ...off, element: field.control(h.button) }),
                  "In a field"
                )
              )
          })
        )
      }
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > p > switch[1]: appearance "none" is "button"",
        "div > p > switch[1]: text-align "start" is "center"",
        "div > p > switch[2]: appearance "none" is "button"",
        "div > p > switch[2]: text-align "start" is "center"",
        "div > div[1] > switch: appearance "none" is "button"",
        "div > div[1] > switch: text-align "start" is "center"",
        "div > div[2] > switch: appearance "none" is "button"",
        "div > div[2] > switch: text-align "start" is "center"",
        "div > field > field-label > switch: appearance "none" is "button"",
        "div > field > field-label > switch: text-align "start" is "center"",
      ]
    `)
  })

  it("in text styled another way, hovered", async () => {
    const text = "block cursor-help whitespace-nowrap text-right font-mono text-destructive uppercase leading-10"
    const result = await parity({
      reference: (
        <label className={text}>
          <CossSwitch defaultChecked /> Marketing
        </label>
      ),
      effect: (h) => h.label.class(text).children(Switch(h, { props: { checked: true } }), " Marketing"),
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=switch]")!)
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "label > switch: appearance "none" is "button"",
        "label > switch: text-align "right" is "center"",
        "label > switch: text-transform "uppercase" is "none"",
      ]
    `)
  })

  it("right to left, off and on", async () => {
    const result = await parity({
      reference: (
        <div className="flex gap-4" dir="rtl">
          <CossSwitch />
          <CossSwitch defaultChecked />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex gap-4").attr("dir", "rtl").children(
          Switch(h, { props: { checked: false } }),
          Switch(h, { props: { checked: true } })
        )
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > switch[1]: appearance "none" is "button"",
        "div > switch[1]: text-align "start" is "center"",
        "div > switch[2]: appearance "none" is "button"",
        "div > switch[2]: text-align "start" is "center"",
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

  it("every state, one focused, dark", async () => {
    const result = await dark(() =>
      parity({
        reference: (
          <div className="flex gap-4 bg-background p-4">
            <CossSwitch />
            <CossSwitch defaultChecked />
            <CossSwitch disabled />
            <CossSwitch defaultChecked disabled />
          </div>
        ),
        effect: (h) =>
          h.div.class("flex gap-4 bg-background p-4").children(
            Switch(h, { props: { checked: false } }),
            Switch(h, { props: { checked: true } }),
            Switch(h, { props: { checked: false, disabled: true } }),
            Switch(h, { props: { checked: true, disabled: true } })
          ),
        interact: focus
      })
    )
    expect(result.pixels).toEqual([])
    // The kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > switch[1]: appearance "none" is "button"",
        "div > switch[1]: text-align "start" is "center"",
        "div > switch[2]: appearance "none" is "button"",
        "div > switch[2]: text-align "start" is "center"",
        "div > switch[3]: appearance "none" is "button"",
        "div > switch[3]: text-align "start" is "center"",
        "div > switch[4]: appearance "none" is "button"",
        "div > switch[4]: text-align "start" is "center"",
      ]
    `)
  })
})
