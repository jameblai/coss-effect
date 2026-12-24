import { Button as CossButton } from "@coss/ui/components/button"
import { Field as CossField, FieldError as CossFieldError } from "@coss/ui/components/field"
import { Label as CossLabel } from "@coss/ui/components/label"
import {
  CursorGrowIcon as CossCursorGrowIcon,
  NumberField as CossNumberField,
  NumberFieldDecrement as CossNumberFieldDecrement,
  NumberFieldGroup as CossNumberFieldGroup,
  NumberFieldIncrement as CossNumberFieldIncrement,
  NumberFieldInput as CossNumberFieldInput,
  NumberFieldScrubArea as CossNumberFieldScrubArea
} from "@coss/ui/components/number-field"
import { Group as CossGroup, GroupSeparator as CossGroupSeparator } from "@coss/ui/components/group"
import type {} from "@vitest/browser-playwright"
import type { Html } from "effect/ui/html"
import { Field, NumberField, type NumberFieldProps } from "effect/ui/kit"
import type { ComponentProps } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { Button } from "#ui/button"
import { FieldError, FieldRoot } from "#ui/field"
import { Group, GroupSeparator } from "#ui/group"
import { Label } from "#ui/label"
import {
  CursorGrowIcon,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  type NumberFieldParts,
  NumberFieldRoot,
  NumberFieldScrubArea,
  type NumberFieldSize
} from "#ui/number-field"
import { parity, type ParityResult } from "../support/parity.tsx"

const ignored = { Updated: () => undefined, Committed: () => undefined }

const CossQuantity = ({ label = "Quantity", ...props }: ComponentProps<typeof CossNumberField> & { label?: string }) => (
  <CossNumberField {...props}>
    <CossNumberFieldGroup>
      <CossNumberFieldDecrement />
      <CossNumberFieldInput aria-label={label} />
      <CossNumberFieldIncrement />
    </CossNumberFieldGroup>
  </CossNumberField>
)

const Quantity = (
  h: Html.H<never>,
  props: NumberFieldProps,
  options: { readonly size?: NumberFieldSize; readonly class?: string; readonly label?: string; readonly key?: string } = {}
) =>
  NumberField(h, {
    key: options.key,
    props,
    onEmit: ignored,
    view: (numberField) =>
      NumberFieldRoot(h, numberField, { size: options.size, class: options.class }).children(
        NumberFieldGroup(h, numberField).children(
          NumberFieldDecrement(h, numberField),
          NumberFieldInput(h, numberField).attr("aria-label", options.label ?? "Quantity"),
          NumberFieldIncrement(h, numberField)
        )
      )
  })

const groupOf = (h: Html.H<never>, numberField: NumberFieldParts) =>
  NumberFieldGroup(h, numberField).children(
    NumberFieldDecrement(h, numberField),
    NumberFieldInput(h, numberField),
    NumberFieldIncrement(h, numberField)
  )

const focusInput = (body: HTMLElement) =>
  body.querySelector<HTMLElement>("[data-slot=number-field-input]")!.focus()

type MouseEventType = "mouseMoved" | "mousePressed" | "mouseReleased"

const mouse = (type: MouseEventType, x: number, y: number, held = false): Promise<unknown> =>
  cdp().send("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    button: held || type !== "mouseMoved" ? "left" : "none",
    buttons: held ? 1 : 0,
    clickCount: type === "mouseMoved" ? 0 : 1
  })

/** Headless Chromium refuses the pointer lock, so the page grants it itself, as a headed browser would. */
const grantPointerLock = (): () => void => {
  let holder: Element | null = null
  const change = (next: Element | null) => {
    holder = next
    document.dispatchEvent(new Event("pointerlockchange"))
  }
  Object.defineProperty(document, "pointerLockElement", { configurable: true, get: () => holder })
  Object.defineProperty(document, "exitPointerLock", { configurable: true, value: () => change(null) })
  Object.defineProperty(document.body, "requestPointerLock", {
    configurable: true,
    value: function(this: Element) {
      change(this)
      return Promise.resolve()
    }
  })
  return () => {
    Reflect.deleteProperty(document, "pointerLockElement")
    Reflect.deleteProperty(document, "exitPointerLock")
    Reflect.deleteProperty(document.body, "requestPointerLock")
  }
}

/** Text styles that nothing shown in the top layer may take from what is around it. */
const styledText =
  "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

const cursorSelector = "[class~='drop-shadow-[0_1px_1px_#0008]']"

/**
 * Presses the scrub area's label without letting go. The moves of a drag are
 * the behaviour test's: the reference only listens for them once its effects
 * have run, and the harness holds those back until this returns.
 */
const pressScrubArea = async (body: HTMLElement) => {
  await mouse("mouseReleased", 1, 1)
  const label = body.querySelector("[data-slot=number-field-scrub-area] [data-slot=label]")!.getBoundingClientRect()
  const x = Math.round(label.left + 10)
  const y = Math.round(label.top + label.height / 2)
  await mouse("mouseMoved", x, y)
  await mouse("mousePressed", x, y, true)
  await expect.poll(() => document.querySelector<HTMLElement>(cursorSelector)?.style.transform ?? "").not.toBe("")
}

describe("number-field", () => {
  let revoke: (() => void) | undefined
  afterEach(async () => {
    if (revoke !== undefined) await mouse("mouseReleased", 1, 1)
    revoke?.()
    revoke = undefined
    await page.viewport(1280, 800)
  })

  for (const size of ["sm", "default", "lg"] as const) {
    for (const width of [1280, 480]) {
      it(`size ${size}, ${width}px wide`, async () => {
        await page.viewport(width, 800)
        const result = await parity({
          reference: <CossQuantity defaultValue={0} size={size} />,
          effect: (h) => Quantity(h, { value: 0 }, { size })
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`[]`)
      })
    }
  }

  it("no size given", async () => {
    const result = await parity({
      reference: <CossQuantity defaultValue={0} />,
      effect: (h) => Quantity(h, { value: 0 })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("empty", async () => {
    const result = await parity({
      reference: <CossQuantity />,
      effect: (h) => Quantity(h, { value: null })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossQuantity defaultValue={42} disabled />,
      effect: (h) => Quantity(h, { value: 42, disabled: true })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("read-only and required", async () => {
    const result = await parity({
      reference: <CossQuantity defaultValue={3} readOnly required />,
      effect: (h) => Quantity(h, { value: 3, readOnly: true, required: true })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("one button disabled", async () => {
    const result = await parity({
      reference: (
        <CossNumberField defaultValue={3}>
          <CossNumberFieldGroup>
            <CossNumberFieldDecrement disabled />
            <CossNumberFieldInput aria-label="Quantity" />
            <CossNumberFieldIncrement disabled />
          </CossNumberFieldGroup>
        </CossNumberField>
      ),
      effect: (h) =>
        NumberField(h, {
          props: { value: 3 },
          onEmit: ignored,
          view: (numberField) =>
            NumberFieldRoot(h, numberField).children(
              NumberFieldGroup(h, numberField).children(
                NumberFieldDecrement(h, numberField, { disabled: true }),
                NumberFieldInput(h, numberField).attr("aria-label", "Quantity"),
                NumberFieldIncrement(h, numberField, { disabled: true })
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("focused", async () => {
    const result = await parity({
      reference: <CossQuantity defaultValue={0} />,
      effect: (h) => Quantity(h, { value: 0 }),
      interact: focusInput
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  for (const slot of ["number-field-decrement", "number-field-increment"]) {
    it(`${slot} hovered`, async () => {
      const result = await parity({
        reference: <CossQuantity defaultValue={0} />,
        effect: (h) => Quantity(h, { value: 0 }),
        interact: (body) => userEvent.hover(body.querySelector(`[data-slot=${slot}]`)!)
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
    })
  }

  for (const focused of [false, true]) {
    for (const dark of [false, true]) {
      it(`invalid${focused ? ", focused" : ""}${dark ? ", dark" : ""}`, async () => {
        const theme = dark ? "dark" : "light"
        const result = await parity({
          reference: (
            <div className={theme}>
              <CossNumberField defaultValue={0}>
                <CossNumberFieldGroup>
                  <CossNumberFieldDecrement />
                  <CossNumberFieldInput aria-invalid="true" aria-label="Quantity" />
                  <CossNumberFieldIncrement />
                </CossNumberFieldGroup>
              </CossNumberField>
            </div>
          ),
          effect: (h) =>
            h.div.class(theme).children(
              NumberField(h, {
                props: { value: 0 },
                onEmit: ignored,
                view: (numberField) =>
                  NumberFieldRoot(h, numberField).children(
                    NumberFieldGroup(h, numberField).children(
                      NumberFieldDecrement(h, numberField),
                      NumberFieldInput(h, numberField).attrs({ "aria-invalid": "true", "aria-label": "Quantity" }),
                      NumberFieldIncrement(h, numberField)
                    )
                  )
              })
            ),
          interact: focused ? focusInput : undefined
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`[]`)
      })
    }
  }

  it("dark", async () => {
    const result = await parity({
      reference: (
        <div className="dark">
          <CossQuantity defaultValue={0} />
        </div>
      ),
      effect: (h) => h.div.class("dark").children(Quantity(h, { value: 0 }))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("with an external label", async () => {
    const result = await parity({
      reference: (
        <div className="flex flex-col items-start gap-2">
          <CossLabel htmlFor="quantity">Quantity</CossLabel>
          <CossNumberField defaultValue={0} id="quantity">
            <CossNumberFieldGroup>
              <CossNumberFieldDecrement />
              <CossNumberFieldInput />
              <CossNumberFieldIncrement />
            </CossNumberFieldGroup>
          </CossNumberField>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col items-start gap-2").children(
          Label(h).attr("for", "quantity").children("Quantity"),
          NumberField(h, {
            props: { value: 0 },
            onEmit: ignored,
            view: (numberField) =>
              NumberFieldRoot(h, numberField).children(
                NumberFieldGroup(h, numberField).children(
                  NumberFieldDecrement(h, numberField),
                  NumberFieldInput(h, numberField, { element: h.input.attr("id", "quantity") }),
                  NumberFieldIncrement(h, numberField)
                )
              )
          })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("with a scrub area", async () => {
    const result = await parity({
      reference: (
        <CossNumberField defaultValue={0}>
          <CossNumberFieldScrubArea label="Quantity" />
          <CossNumberFieldGroup>
            <CossNumberFieldDecrement />
            <CossNumberFieldInput />
            <CossNumberFieldIncrement />
          </CossNumberFieldGroup>
        </CossNumberField>
      ),
      effect: (h) =>
        NumberField(h, {
          props: { value: 0 },
          onEmit: ignored,
          view: (numberField) =>
            NumberFieldRoot(h, numberField).children(
              NumberFieldScrubArea(h, numberField, { label: "Quantity" }),
              groupOf(h, numberField)
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a scrub area with its own class, disabled with the field", async () => {
    const result = await parity({
      reference: (
        <CossNumberField defaultValue={0} disabled id="quantity">
          <CossNumberFieldScrubArea className="w-full cursor-default" direction="vertical" label="Quantity" />
          <CossNumberFieldGroup>
            <CossNumberFieldInput />
          </CossNumberFieldGroup>
        </CossNumberField>
      ),
      effect: (h) =>
        NumberField(h, {
          props: { value: 0, disabled: true },
          onEmit: ignored,
          view: (numberField) =>
            NumberFieldRoot(h, numberField).children(
              NumberFieldScrubArea(h, numberField, {
                class: "w-full cursor-default",
                direction: "vertical",
                label: "Quantity"
              }),
              NumberFieldGroup(h, numberField).children(
                NumberFieldInput(h, numberField, { element: h.input.attr("id", "quantity") })
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  const scrubbed = {
    reference: (
      <CossNumberField defaultValue={0}>
        <CossNumberFieldScrubArea label="Quantity" />
        <CossNumberFieldGroup>
          <CossNumberFieldDecrement />
          <CossNumberFieldInput />
          <CossNumberFieldIncrement />
        </CossNumberFieldGroup>
      </CossNumberField>
    ),
    effect: (h: Html.H<never>) =>
      NumberField(h, {
        props: { value: 0 },
        onEmit: ignored,
        view: (numberField) =>
          NumberFieldRoot(h, numberField).children(
            NumberFieldScrubArea(h, numberField, { label: "Quantity" }),
            groupOf(h, numberField)
          )
      }),
    interact: pressScrubArea
  }

  it("the cursor during a scrub", async () => {
    revoke = grantPointerLock()
    const result = await parity({ ...scrubbed, scope: cursorSelector })
    expect(result.design).toEqual([])
    // The kit's cursor is a popover, in the browser's top layer.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "span: overlay "none" is "auto"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "span: aria-hidden (absent) is "true"",
        "span: id (absent) is "(generated)"",
        "span: popover (absent) is "manual"",
        "span: style (absent) is the text styles of a child of <body> (popupInBody)",
        "span: style background (absent) is "none"",
        "span: style color (absent) is "inherit"",
        "span: style inset (absent) is "0px auto auto 0px"",
        "span: style left "0px" is (absent)",
        "span: style margin (absent) is "0px"",
        "span: style overflow (absent) is "visible"",
        "span: style top "0px" is (absent)",
      ]
    `)
  })

  it("the cursor during a scrub, in a styled container", async () => {
    revoke = grantPointerLock()
    const result = await parity({
      ...scrubbed,
      effect: (h) => h.div.class(styledText).children(scrubbed.effect(h)),
      scope: cursorSelector
    })
    expect(result.design).toEqual([])
    // The kit's cursor is a popover, in the browser's top layer.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "span: overlay "none" is "auto"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "span: aria-hidden (absent) is "true"",
        "span: id (absent) is "(generated)"",
        "span: popover (absent) is "manual"",
        "span: style (absent) is the text styles of a child of <body> (popupInBody)",
        "span: style background (absent) is "none"",
        "span: style color (absent) is "inherit"",
        "span: style inset (absent) is "0px auto auto 0px"",
        "span: style left "0px" is (absent)",
        "span: style margin (absent) is "0px"",
        "span: style overflow (absent) is "visible"",
        "span: style top "0px" is (absent)",
      ]
    `)
  })

  it("the field during a scrub", async () => {
    revoke = grantPointerLock()
    const result = await parity({
      ...scrubbed,
      remove: { reference: [cursorSelector], effect: [cursorSelector] }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span data-scrubbing role="presentation"> (removed by "[class~='drop-shadow-[0_1px_1px_#0008]']")",
        "effect only: <span data-scrubbing aria-hidden="true" popover="manual" role="presentation"> (removed by "[class~='drop-shadow-[0_1px_1px_#0008]']")",
      ]
    `)
  })

  const withinRange = (value: number): Promise<ParityResult> =>
    parity({
      reference: <CossQuantity defaultValue={value} max={10} min={0} />,
      effect: (h) => Quantity(h, { value, min: 0, max: 10 })
    })

  it("within a range of 0 to 10, at 0", async () => {
    const result = await withinRange(0)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "number-field > number-field-group > number-field-decrement: disabled "" is (absent)",
      ]
    `)
  })

  it("within a range of 0 to 10, at 5", async () => {
    const result = await withinRange(5)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("within a range of 0 to 10, at 10", async () => {
    const result = await withinRange(10)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "number-field > number-field-group > number-field-increment: disabled "" is (absent)",
      ]
    `)
  })

  it("a formatted value", async () => {
    const result = await parity({
      reference: (
        <CossQuantity defaultValue={1234.5} format={{ currency: "USD", style: "currency" }} label="Amount in USD" />
      ),
      effect: (h) =>
        Quantity(h, { value: 1234.5, format: { currency: "USD", style: "currency" } }, { label: "Amount in USD" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.effectHtml).toContain("$1,234.50")
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("two fields with steps, each labelled by its own scrub area", async () => {
    const steps = [10, 0.1]
    const result = await parity({
      reference: (
        <div className="flex flex-col gap-6">
          {steps.map((step) => (
            <CossNumberField defaultValue={0} key={step} step={step}>
              <CossNumberFieldScrubArea label={`Step ${step}`} />
              <CossNumberFieldGroup>
                <CossNumberFieldDecrement />
                <CossNumberFieldInput />
                <CossNumberFieldIncrement />
              </CossNumberFieldGroup>
            </CossNumberField>
          ))}
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col gap-6").children(
          steps.map((step) =>
            NumberField(h, {
              key: String(step),
              props: { value: 0, step },
              onEmit: ignored,
              view: (numberField) =>
                NumberFieldRoot(h, numberField).children(
                  NumberFieldScrubArea(h, numberField, { label: `Step ${step}` }),
                  groupOf(h, numberField)
                )
            })
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  const inField = (state: "enabled" | "invalid" | "disabled"): Promise<ParityResult> =>
    parity({
      reference: (
        <CossField
          disabled={state === "disabled"}
          invalid={state === "invalid" ? true : undefined}
          name="quantity"
        >
          <CossNumberField defaultValue={1} max={100} min={1}>
            <CossNumberFieldScrubArea label="Quantity" />
            <CossNumberFieldGroup>
              <CossNumberFieldDecrement />
              <CossNumberFieldInput />
              <CossNumberFieldIncrement />
            </CossNumberFieldGroup>
          </CossNumberField>
          <CossFieldError match={state === "invalid"}>Enter a quantity.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { disabled: state === "disabled", invalid: state === "invalid" ? true : undefined, filled: true },
          view: (field) =>
            FieldRoot(h, field).children(
              NumberField(h, {
                props: { value: 1, max: 100, min: 1, name: "quantity", disabled: field.disabled },
                onEmit: ignored,
                view: (numberField) =>
                  NumberFieldRoot(h, numberField, { element: field.root(h.div) }).children(
                    NumberFieldScrubArea(h, numberField, { element: field.root(h.span), label: "Quantity" }),
                    NumberFieldGroup(h, numberField, { element: field.root(h.div) }).children(
                      NumberFieldDecrement(h, numberField, { element: field.root(h.button) }),
                      NumberFieldInput(h, numberField, { element: field.control(h.input) }),
                      NumberFieldIncrement(h, numberField, { element: field.root(h.button) })
                    )
                  )
              }),
              FieldError(h, field)?.children("Enter a quantity.")
            )
        })
    })

  it("in a field, enabled", async () => {
    const result = await inField("enabled")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > number-field > number-field-group > number-field-decrement: disabled "" is (absent)",
      ]
    `)
  })

  it("in a field, invalid", async () => {
    const result = await inField("invalid")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > number-field > number-field-group > number-field-decrement: disabled "" is (absent)",
      ]
    `)
  })

  it("in a field, disabled", async () => {
    const result = await inField("disabled")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a pill, and a class and a name of its own on every part", async () => {
    const result = await parity({
      reference: (
        <CossNumberField className="w-40 gap-4" defaultValue={0}>
          <CossNumberFieldGroup className="[--radius-lg:9999px] [--radius:9999px]">
            <CossNumberFieldDecrement aria-label="Fewer" className="px-1" />
            <CossNumberFieldInput aria-label="Quantity" className="text-left" />
            <CossNumberFieldIncrement aria-label="More" className="px-6" />
          </CossNumberFieldGroup>
        </CossNumberField>
      ),
      effect: (h) =>
        NumberField(h, {
          props: { value: 0 },
          onEmit: ignored,
          view: (numberField) =>
            NumberFieldRoot(h, numberField, { class: "w-40 gap-4" }).children(
              NumberFieldGroup(h, numberField, { class: "[--radius-lg:9999px] [--radius:9999px]" }).children(
                NumberFieldDecrement(h, numberField, { class: "px-1" }).attr("aria-label", "Fewer"),
                NumberFieldInput(h, numberField, { class: "text-left" }).attr("aria-label", "Quantity"),
                NumberFieldIncrement(h, numberField, { class: "px-6" }).attr("aria-label", "More")
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  for (const focused of [false, true]) {
    for (const { size, width } of [
      { size: "default", width: 1280 },
      { size: "sm", width: 480 },
      { size: "lg", width: 1280 }
    ] as const) {
      it(`its root drawn as its group, size ${size}, ${width}px wide${focused ? ", focused" : ""}`, async () => {
        await page.viewport(width, 800)
        const result = await parity({
          reference: (
            <CossNumberField className="gap-0" defaultValue={10} render={<CossNumberFieldGroup />} size={size}>
              <CossNumberFieldInput aria-label="Enter the amount" className="text-left" />
            </CossNumberField>
          ),
          effect: (h) =>
            NumberField(h, {
              props: { value: 10 },
              onEmit: ignored,
              view: (numberField) =>
                NumberFieldRoot(h, numberField, { class: "gap-0", group: true, size }).children(
                  NumberFieldInput(h, numberField, { class: "text-left" }).attr("aria-label", "Enter the amount")
                )
            }),
          interact: focused ? focusInput : undefined
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`[]`)
      })
    }
  }

  it("two roots drawn as their groups, side by side in a group", async () => {
    const ends = [["Min value", "From"], ["Max value", "To"]] as const
    const cossEnd = ([label, placeholder]: (typeof ends)[number]) => (
      <CossNumberField aria-label={label} render={<CossNumberFieldGroup />}>
        <CossNumberFieldInput className="text-left" placeholder={placeholder} />
      </CossNumberField>
    )
    const end = (h: Html.H<never>, [label, placeholder]: (typeof ends)[number]) =>
      NumberField(h, {
        key: label,
        props: { value: null },
        onEmit: ignored,
        view: (numberField) =>
          NumberFieldRoot(h, numberField, { group: true }).attr("aria-label", label).children(
            NumberFieldInput(h, numberField, { class: "text-left" }).attr("placeholder", placeholder)
          )
      })
    const result = await parity({
      reference: (
        <CossGroup aria-label="Range input">
          {cossEnd(ends[0])}
          <CossGroupSeparator />
          {cossEnd(ends[1])}
        </CossGroup>
      ),
      effect: (h) =>
        Group(h).attr("aria-label", "Range input").children(end(h, ends[0]), GroupSeparator(h), end(h, ends[1]))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("called around a group, its root drawn as its group beside a button", async () => {
    const result = await parity({
      reference: (
        <CossGroup aria-label="Payment amount">
          <CossNumberField className="gap-0" defaultValue={10} render={<CossNumberFieldGroup />}>
            <CossNumberFieldInput aria-label="Enter the amount" className="text-left" />
          </CossNumberField>
          <CossGroupSeparator />
          <CossButton variant="outline">Send</CossButton>
        </CossGroup>
      ),
      effect: (h) =>
        NumberField(h, {
          props: { value: 10 },
          onEmit: ignored,
          view: (numberField) =>
            Group(h).attr("aria-label", "Payment amount").children(
              NumberFieldRoot(h, numberField, { class: "gap-0", group: true }).children(
                NumberFieldInput(h, numberField, { class: "text-left" }).attr("aria-label", "Enter the amount")
              ),
              GroupSeparator(h),
              Button(h, { variant: "outline" }).children("Send")
            )
        }),
      interact: focusInput
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("every part of the frame on another tag", async () => {
    const result = await parity({
      reference: (
        <CossNumberField className="gap-3" defaultValue={0} render={<section className="p-1" />}>
          <CossNumberFieldScrubArea label="Quantity" render={<div className="p-1" />} />
          <CossNumberFieldGroup render={<fieldset className="p-1" />}>
            <CossNumberFieldInput />
          </CossNumberFieldGroup>
        </CossNumberField>
      ),
      effect: (h) =>
        NumberField(h, {
          props: { value: 0 },
          onEmit: ignored,
          view: (numberField) =>
            NumberFieldRoot(h, numberField, { class: "gap-3", element: h.section.class("p-1") }).children(
              NumberFieldScrubArea(h, numberField, { element: h.div.class("p-1"), label: "Quantity" }),
              NumberFieldGroup(h, numberField, { element: h.fieldset.class("p-1") }).children(
                NumberFieldInput(h, numberField)
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("the cursor's icon", async () => {
    const result = await parity({
      reference: (
        <div>
          <CossCursorGrowIcon />
          <CossCursorGrowIcon className="size-10" />
        </div>
      ),
      effect: (h) => h.div.children(CursorGrowIcon(h), CursorGrowIcon(h, { class: "size-10" }))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})
