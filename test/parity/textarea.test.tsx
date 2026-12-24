import { Label as CossLabel } from "@coss/ui/components/label"
import { Textarea as CossTextarea } from "@coss/ui/components/textarea"
import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Label } from "#ui/label"
import { Textarea } from "#ui/textarea"
import { parity } from "../support/parity.tsx"

const focusTextarea = (body: HTMLElement) => body.querySelector<HTMLTextAreaElement>("[data-slot=textarea]")!.focus()

const looks = [
  { width: 480, theme: "light" },
  { width: 480, theme: "dark" },
  { width: 1280, theme: "dark" }
] as const

describe("textarea", () => {
  afterEach(() => page.viewport(1280, 800))

  it("default", async () => {
    const result = await parity({
      reference: <CossTextarea placeholder="Type your message here" />,
      effect: (h) => Textarea(h).attr("placeholder", "Type your message here")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("small", async () => {
    const result = await parity({
      reference: <CossTextarea placeholder="Type your message here" size="sm" />,
      effect: (h) => Textarea(h, { size: "sm" }).attr("placeholder", "Type your message here")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("large", async () => {
    const result = await parity({
      reference: <CossTextarea placeholder="Type your message here" size="lg" />,
      effect: (h) => Textarea(h, { size: "lg" }).attr("placeholder", "Type your message here")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("numeric size", async () => {
    const result = await parity({
      reference: <CossTextarea aria-label="Notes" size={4} />,
      effect: (h) => Textarea(h, { size: 4 }).attr("aria-label", "Notes")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossTextarea disabled placeholder="Can't type here" />,
      effect: (h) => Textarea(h, { props: { disabled: true } }).attr("placeholder", "Can't type here")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("disabled by its attribute", async () => {
    const result = await parity({
      reference: (
        <div>
          <CossTextarea aria-label="Chained" disabled />
          <CossTextarea aria-label="On the element" disabled />
          <CossTextarea aria-label="With a value" disabled readOnly value="Ada" />
        </div>
      ),
      effect: (h) =>
        h.div.children(
          Textarea(h).attrs({ "aria-label": "Chained", disabled: "" }),
          Textarea(h, { element: h.textarea.disabled(true) }).attr("aria-label", "On the element"),
          Textarea(h, { props: { value: "Ada" } }).attrs({ "aria-label": "With a value", disabled: "", readonly: "" })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > textarea-control[1] > textarea: id "(generated)" is (absent)",
        "div > textarea-control[2] > textarea: id "(generated)" is (absent)",
        "div > textarea-control[3] > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("read-only with a value", async () => {
    const value = "This is a read-only textarea"
    const result = await parity({
      // React writes a default value as the textarea's text, which a kit `textarea` builder can't hold: it
      // sets the value property. The value is put in place on both sides instead, and compared as `prop:value`.
      reference: <CossTextarea aria-label="Read-only text" className="read-only:bg-muted" readOnly />,
      effect: (h) =>
        Textarea(h, { class: "read-only:bg-muted", props: { value } }).attrs({
          "aria-label": "Read-only text",
          readonly: ""
        }),
      interact: (body) => {
        body.querySelector<HTMLTextAreaElement>("[data-slot=textarea]")!.value = value
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("class on the frame", async () => {
    const result = await parity({
      reference: (
        <CossTextarea
          aria-label="Message"
          className="border-transparent bg-muted shadow-none before:hidden"
          placeholder="Type your message here"
        />
      ),
      effect: (h) =>
        Textarea(h, { class: "border-transparent bg-muted shadow-none before:hidden" }).attrs({
          "aria-label": "Message",
          placeholder: "Type your message here"
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("fixed rows", async () => {
    const result = await parity({
      reference: (
        <CossTextarea className="*:field-sizing-fixed *:min-h-0" placeholder="Type your message here" rows={2} />
      ),
      effect: (h) =>
        Textarea(h, { class: "*:field-sizing-fixed *:min-h-0" }).attrs({
          placeholder: "Type your message here",
          rows: "2"
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("unstyled", async () => {
    const result = await parity({
      reference: <CossTextarea aria-label="Plain" unstyled />,
      effect: (h) => Textarea(h, { unstyled: true }).attr("aria-label", "Plain")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("invalid and focused", async () => {
    const result = await parity({
      reference: <CossTextarea aria-invalid aria-label="Message" />,
      effect: (h) => Textarea(h).attrs({ "aria-invalid": "true", "aria-label": "Message" }),
      interact: focusTextarea
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("focused", async () => {
    const result = await parity({
      reference: <CossTextarea aria-label="Message" />,
      effect: (h) => Textarea(h).attr("aria-label", "Message"),
      interact: focusTextarea
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("with a label", async () => {
    const result = await parity({
      reference: (
        <div className="flex flex-col items-start gap-2">
          <CossLabel htmlFor="message">Message</CossLabel>
          <CossTextarea id="message" name="message" placeholder="Type your message here" />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col items-start gap-2").children(
          Label(h).attr("for", "message").children("Message"),
          Textarea(h).attrs({ id: "message", name: "message", placeholder: "Type your message here" })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  for (const { width, theme } of looks) {
    for (const size of ["sm", "default", "lg", 4] as const) {
      it(`size ${size}, ${width}px wide, ${theme}`, async () => {
        await page.viewport(width, 800)
        const result = await parity({
          reference: (
            <div className={theme}>
              <CossTextarea aria-label="Plain" placeholder="Plain" size={size} />
              <CossTextarea aria-invalid aria-label="Invalid" placeholder="Invalid" size={size} />
              <CossTextarea aria-label="Disabled" disabled placeholder="Disabled" size={size} />
            </div>
          ),
          effect: (h) =>
            h.div.class(theme).children(
              Textarea(h, { size }).attrs({ "aria-label": "Plain", placeholder: "Plain" }),
              Textarea(h, { size }).attrs({ "aria-invalid": "true", "aria-label": "Invalid", placeholder: "Invalid" }),
              Textarea(h, { size, props: { disabled: true } }).attrs({ "aria-label": "Disabled", placeholder: "Disabled" })
            )
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "div > textarea-control[1] > textarea: id "(generated)" is (absent)",
            "div > textarea-control[2] > textarea: id "(generated)" is (absent)",
            "div > textarea-control[3] > textarea: id "(generated)" is (absent)",
          ]
        `)
      })
    }
  }

  for (const invalid of [false, true]) {
    it(`focused${invalid ? " and invalid" : ""}, dark`, async () => {
      const result = await parity({
        reference: (
          <div className="dark">
            <CossTextarea aria-invalid={invalid || undefined} aria-label="Name" />
          </div>
        ),
        effect: (h) =>
          h.div.class("dark").children(
            Textarea(h).attrs({ "aria-invalid": invalid ? "true" : undefined, "aria-label": "Name" })
          ),
        interact: focusTextarea
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > textarea-control > textarea: id "(generated)" is (absent)",
        ]
      `)
    })
  }
})
