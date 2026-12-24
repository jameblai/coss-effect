import { Input as CossInput } from "@coss/ui/components/input"
import { Label as CossLabel } from "@coss/ui/components/label"
import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Input } from "#ui/input"
import { Label } from "#ui/label"
import { parity } from "../support/parity.tsx"

const focusInput = (body: HTMLElement) => body.querySelector<HTMLInputElement>("[data-slot=input]")!.focus()

const looks = [
  { width: 480, theme: "light" },
  { width: 480, theme: "dark" },
  { width: 1280, theme: "dark" }
] as const

describe("input", () => {
  afterEach(() => page.viewport(1280, 800))

  it("default", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Enter text" placeholder="Enter text" type="text" />,
      effect: (h) => Input(h).attrs({ "aria-label": "Enter text", placeholder: "Enter text", type: "text" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("small", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Enter text" placeholder="Enter text" size="sm" type="text" />,
      effect: (h) => Input(h, { size: "sm" }).attrs({ "aria-label": "Enter text", placeholder: "Enter text", type: "text" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("large", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Enter text" placeholder="Enter text" size="lg" type="text" />,
      effect: (h) => Input(h, { size: "lg" }).attrs({ "aria-label": "Enter text", placeholder: "Enter text", type: "text" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("numeric size", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Code" size={6} />,
      effect: (h) => Input(h, { size: 6 }).attr("aria-label", "Code")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Disabled" disabled placeholder="Disabled" type="text" />,
      effect: (h) =>
        Input(h, { props: { disabled: true } }).attrs({ "aria-label": "Disabled", placeholder: "Disabled", type: "text" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  for (const value of [undefined, "Ada"]) {
    it(`disabled by its attribute, ${value === undefined ? "without" : "with"} a value`, async () => {
      const result = await parity({
        reference: (
          <div>
            <CossInput aria-label="Chained" disabled readOnly value={value} />
            <CossInput aria-label="On the element" disabled readOnly value={value} />
          </div>
        ),
        effect: (h) =>
          h.div.children(
            Input(h, { props: { value } }).attrs({ "aria-label": "Chained", disabled: "", readonly: "" }),
            Input(h, { element: h.input.disabled(true), props: { value } })
              .attrs({ "aria-label": "On the element", readonly: "" })
          )
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > input-control[1] > input: id "(generated)" is (absent)",
          "div > input-control[2] > input: id "(generated)" is (absent)",
        ]
      `)
    })
  }

  it("controlled and disabled", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Name" disabled readOnly value="Ada" />,
      effect: (h) => Input(h, { props: { value: "Ada", disabled: true } }).attrs({ "aria-label": "Name", readonly: "" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("file", async () => {
    const result = await parity({
      reference: <CossInput aria-label="File" type="file" />,
      effect: (h) => Input(h).attrs({ "aria-label": "File", type: "file" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("search", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Search" placeholder="Search…" type="search" />,
      effect: (h) => Input(h).attrs({ "aria-label": "Search", placeholder: "Search…", type: "search" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("read-only with a value", async () => {
    const result = await parity({
      reference: (
        <CossInput className="read-only:bg-muted" defaultValue="This is a read-only input" readOnly type="text" />
      ),
      effect: (h) =>
        Input(h, { class: "read-only:bg-muted", props: { value: "This is a read-only input" } }).attrs({
          readonly: "",
          type: "text"
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("class on the frame", async () => {
    const result = await parity({
      reference: (
        <CossInput
          aria-label="Email"
          className="border-transparent bg-muted shadow-none before:hidden"
          placeholder="Email"
          type="email"
        />
      ),
      effect: (h) =>
        Input(h, { class: "border-transparent bg-muted shadow-none before:hidden" }).attrs({
          "aria-label": "Email",
          placeholder: "Email",
          type: "email"
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("rounded through the radius variables", async () => {
    const result = await parity({
      reference: (
        <CossInput
          aria-label="Enter text"
          className="[--radius-lg:9999px] [--radius:9999px]"
          placeholder="Enter text"
          type="text"
        />
      ),
      effect: (h) =>
        Input(h, { class: "[--radius-lg:9999px] [--radius:9999px]" }).attrs({
          "aria-label": "Enter text",
          placeholder: "Enter text",
          type: "text"
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("unstyled", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Plain" unstyled />,
      effect: (h) => Input(h, { unstyled: true }).attr("aria-label", "Plain")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("unstyled with a class", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Plain" className="flex-1" unstyled />,
      effect: (h) => Input(h, { unstyled: true, class: "flex-1" }).attr("aria-label", "Plain")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("native input", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Native" nativeInput placeholder="Native" />,
      effect: (h) => Input(h, { nativeInput: true }).attrs({ "aria-label": "Native", placeholder: "Native" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("invalid", async () => {
    const result = await parity({
      reference: <CossInput aria-invalid aria-label="Email" placeholder="Email" type="email" />,
      effect: (h) => Input(h).attrs({ "aria-invalid": "true", "aria-label": "Email", placeholder: "Email", type: "email" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("focused", async () => {
    const result = await parity({
      reference: <CossInput aria-label="Email" placeholder="Email" type="email" />,
      effect: (h) => Input(h).attrs({ "aria-label": "Email", placeholder: "Email", type: "email" }),
      interact: focusInput
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("focused and invalid", async () => {
    const result = await parity({
      reference: <CossInput aria-invalid aria-label="Email" placeholder="Email" type="email" />,
      effect: (h) => Input(h).attrs({ "aria-invalid": "true", "aria-label": "Email", placeholder: "Email", type: "email" }),
      interact: focusInput
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("with a label", async () => {
    const result = await parity({
      reference: (
        <div className="flex flex-col items-start gap-2">
          <CossLabel htmlFor="email">
            Email <span className="text-destructive">*</span>
          </CossLabel>
          <CossInput id="email" placeholder="you@example.com" required type="email" />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col items-start gap-2").children(
          Label(h).attr("for", "email").children("Email ", h.span.class("text-destructive").children("*")),
          Input(h).attrs({ id: "email", placeholder: "you@example.com", required: "", type: "email" })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("beside a button, filling the row", async () => {
    const result = await parity({
      reference: (
        <div className="flex gap-2">
          <CossInput aria-label="Email" className="flex-1" placeholder="you@example.com" type="email" />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex gap-2").children(
          Input(h, { class: "flex-1" }).attrs({ "aria-label": "Email", placeholder: "you@example.com", type: "email" })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  for (const { width, theme } of looks) {
    for (const size of ["sm", "default", "lg", 4] as const) {
      it(`size ${size}, ${width}px wide, ${theme}`, async () => {
        await page.viewport(width, 800)
        const result = await parity({
          reference: (
            <div className={theme}>
              <CossInput aria-label="Plain" placeholder="Plain" size={size} />
              <CossInput aria-invalid aria-label="Invalid" placeholder="Invalid" size={size} />
              <CossInput aria-label="Disabled" disabled placeholder="Disabled" size={size} />
            </div>
          ),
          effect: (h) =>
            h.div.class(theme).children(
              Input(h, { size }).attrs({ "aria-label": "Plain", placeholder: "Plain" }),
              Input(h, { size }).attrs({ "aria-invalid": "true", "aria-label": "Invalid", placeholder: "Invalid" }),
              Input(h, { size, props: { disabled: true } }).attrs({ "aria-label": "Disabled", placeholder: "Disabled" })
            )
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "div > input-control[1] > input: id "(generated)" is (absent)",
            "div > input-control[2] > input: id "(generated)" is (absent)",
            "div > input-control[3] > input: id "(generated)" is (absent)",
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
            <CossInput aria-invalid={invalid || undefined} aria-label="Name" />
          </div>
        ),
        effect: (h) =>
          h.div.class("dark").children(
            Input(h).attrs({ "aria-invalid": invalid ? "true" : undefined, "aria-label": "Name" })
          ),
        interact: focusInput
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > input-control > input: id "(generated)" is (absent)",
        ]
      `)
    })
  }
})
