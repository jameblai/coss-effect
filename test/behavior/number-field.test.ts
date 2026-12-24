import type {} from "@vitest/browser-playwright"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, NumberField } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, userEvent } from "vitest/browser"
import { FieldLabel, FieldRoot } from "#ui/field"
import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
  NumberFieldScrubArea
} from "#ui/number-field"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  UpdatedQuantity: { value: Schema.NullOr(Schema.Number) },
  CommittedQuantity: { value: Schema.NullOr(Schema.Number) },
  UpdatedPrice: { value: Schema.NullOr(Schema.Number) },
  UpdatedSeats: { value: Schema.NullOr(Schema.Number) },
  UpdatedLocked: { value: Schema.NullOr(Schema.Number) }
})

const NullableNumber = Schema.NullOr(Schema.Number)

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    quantity: NullableNumber,
    committed: NullableNumber,
    price: NullableNumber,
    seats: NullableNumber,
    locked: NullableNumber
  }),
  message: Message
}).make({
  init: () => ({ quantity: 5, committed: null, price: 1234.5, seats: 0, locked: 42 }),
  update: {
    UpdatedQuantity: ($, { value }) => $.evolve({ quantity: value }),
    CommittedQuantity: ($, { value }) => $.evolve({ committed: value }),
    UpdatedPrice: ($, { value }) => $.evolve({ price: value }),
    UpdatedSeats: ($, { value }) => $.evolve({ seats: value }),
    UpdatedLocked: ($, { value }) => $.evolve({ locked: value })
  },
  view: (h, model) =>
    h.form.class("flex w-80 flex-col gap-6 p-10").children(
      h.output.children(String(model.committed)),
      NumberField(h, {
        key: "quantity",
        props: { value: model.quantity, min: 0, max: 20, name: "quantity" },
        onEmit: {
          Updated: ({ value }) => Message.UpdatedQuantity({ value }),
          Committed: ({ value }) => Message.CommittedQuantity({ value })
        },
        view: (numberField) =>
          NumberFieldRoot(h, numberField).attr("id", "quantity-field").children(
            NumberFieldScrubArea(h, numberField, { label: "Quantity", for: "quantity" }),
            NumberFieldGroup(h, numberField).children(
              NumberFieldDecrement(h, numberField),
              NumberFieldInput(h, numberField, { element: h.input.attr("id", "quantity") }),
              NumberFieldIncrement(h, numberField)
            )
          )
      }),
      NumberField(h, {
        key: "price",
        props: { value: model.price, format: { style: "currency", currency: "USD" }, locale: "en-US" },
        onEmit: { Updated: ({ value }) => Message.UpdatedPrice({ value }), Committed: () => undefined },
        view: (numberField) =>
          NumberFieldRoot(h, numberField, { size: "sm" }).attr("id", "price-field").children(
            NumberFieldGroup(h, numberField).children(
              NumberFieldDecrement(h, numberField),
              NumberFieldInput(h, numberField).attr("aria-label", "Price"),
              NumberFieldIncrement(h, numberField)
            )
          )
      }),
      Field(h, {
        props: { id: "seats" },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("Seats"),
            NumberField(h, {
              props: { value: model.seats, disabled: field.disabled },
              onEmit: { Updated: ({ value }) => Message.UpdatedSeats({ value }), Committed: () => undefined },
              view: (numberField) =>
                NumberFieldRoot(h, numberField, { size: "lg" }).attr("id", "seats-field")
                  .children(
                    NumberFieldScrubArea(h, numberField, {
                      for: "seats",
                      label: "Drag",
                      direction: "vertical",
                      pixelSensitivity: 5
                    }),
                    NumberFieldGroup(h, numberField).children(
                      NumberFieldDecrement(h, numberField, { disabled: true }),
                      NumberFieldInput(h, numberField, { element: field.control(h.input) }),
                      NumberFieldIncrement(h, numberField)
                    )
                  )
            })
          )
      }),
      NumberField(h, {
        key: "locked",
        props: { value: model.locked, disabled: true, name: "locked" },
        onEmit: { Updated: ({ value }) => Message.UpdatedLocked({ value }), Committed: () => undefined },
        view: (numberField) =>
          NumberFieldRoot(h, numberField).attr("id", "locked-field").children(
            NumberFieldScrubArea(h, numberField, { label: "Locked", for: "locked" }),
            NumberFieldGroup(h, numberField).children(
              NumberFieldDecrement(h, numberField),
              NumberFieldInput(h, numberField, { element: h.input.attr("id", "locked") }),
              NumberFieldIncrement(h, numberField)
            )
          )
      })
    )
})

type FieldName = "quantity" | "price" | "seats" | "locked"

const part = <E extends HTMLElement = HTMLElement>(field: FieldName, name: string) =>
  document.querySelector<E>(`#${field}-field [data-slot=number-field-${name}]`)!
const input = (field: FieldName) => part<HTMLInputElement>(field, "input")
const committed = () => document.querySelector("output")!.textContent
const formValue = (name: string) => new FormData(document.querySelector("form")!).get(name)
const cursor = () => document.querySelector<HTMLElement>("[popover]")

let held = false
const mouse = (type: "mouseMoved" | "mousePressed" | "mouseReleased", x: number, y: number): Promise<unknown> => {
  if (type !== "mouseMoved") held = type === "mousePressed"
  return cdp().send("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    button: held || type === "mouseReleased" ? "left" : "none",
    buttons: held ? 1 : 0,
    clickCount: type === "mouseMoved" ? 0 : 1
  })
}

const centreOf = (element: Element) => {
  const rect = element.getBoundingClientRect()
  return { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) }
}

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

describe("number-field", () => {
  let mounted: Mounted | undefined
  let revoke: (() => void) | undefined
  afterEach(async () => {
    if (held) await mouse("mouseReleased", 1, 1)
    await mounted?.unmount()
    mounted = undefined
    revoke?.()
    revoke = undefined
  })

  it("is laid out as one row, its input between its buttons, in three sizes", async () => {
    mounted = await mount(Example)
    const decrement = part("quantity", "decrement").getBoundingClientRect()
    const field = input("quantity").getBoundingClientRect()
    const increment = part("quantity", "increment").getBoundingClientRect()
    expect(field.width).toBeGreaterThan(100)
    expect(decrement.right).toBeCloseTo(field.left, 0)
    expect(increment.left).toBeCloseTo(field.right, 0)
    expect(decrement.height).toBe(field.height)
    expect(input("price").getBoundingClientRect().height).toBeLessThan(field.height)
    expect(input("seats").getBoundingClientRect().height).toBeGreaterThan(field.height)
  })

  it("steps with its buttons, focuses the input and stops at the ends of the range", async () => {
    mounted = await mount(Example)
    await userEvent.click(part("quantity", "increment"))
    await expect.poll(() => input("quantity").value).toBe("6")
    expect(document.activeElement).toBe(input("quantity"))
    await expect.poll(committed).toBe("6")
    await userEvent.click(part("quantity", "decrement"))
    await userEvent.click(part("quantity", "decrement"))
    await expect.poll(() => input("quantity").value).toBe("4")
    expect(formValue("quantity")).toBe("4")

    await userEvent.keyboard("{End}")
    await expect.poll(() => input("quantity").value).toBe("20")
    await expect.poll(() => part("quantity", "increment").getAttribute("aria-disabled")).toBe("true")
    expect(part("quantity", "decrement").getAttribute("aria-disabled")).toBeNull()
    await userEvent.click(part("quantity", "increment"), { force: true })
    await mounted.settle()
    expect(input("quantity").value).toBe("20")
  })

  it("repeats while a button is held, and commits on the release at the end of the range", async () => {
    mounted = await mount(Example)
    const { x, y } = centreOf(part("quantity", "decrement"))
    await mouse("mouseMoved", x, y)
    await mouse("mousePressed", x, y)
    await expect.poll(() => input("quantity").value, { timeout: 5000 }).toBe("0")
    expect(committed()).toBe("null")
    await mouse("mouseReleased", x, y)
    await expect.poll(committed).toBe("0")
  })

  it("steps with the arrow keys, by ten with Shift and a tenth with Alt, and to the ends with Home and End", async () => {
    mounted = await mount(Example)
    await userEvent.click(input("quantity"))
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}")
    await expect.poll(() => input("quantity").value).toBe("6")
    await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}")
    await expect.poll(() => input("quantity").value).toBe("16")
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}")
    await expect.poll(() => input("quantity").value).toBe("15.9")
    await userEvent.keyboard("{Home}")
    await expect.poll(() => input("quantity").value).toBe("0")
  })

  it("takes typed digits, refuses letters, and keeps the value in the range when it is left", async () => {
    mounted = await mount(Example)
    await userEvent.click(input("quantity"))
    await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}9x9")
    await expect.poll(() => input("quantity").value).toBe("99")
    await userEvent.tab()
    await expect.poll(() => input("quantity").value).toBe("20")
    await expect.poll(committed).toBe("20")

    await userEvent.clear(input("quantity"))
    await userEvent.tab()
    await expect.poll(committed).toBe("null")
    expect(input("quantity").value).toBe("")
    expect(formValue("quantity")).toBe("")
  })

  it("shows and reads a currency", async () => {
    mounted = await mount(Example)
    expect(input("price").value).toBe("$1,234.50")
    await userEvent.click(input("price"))
    await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}2000")
    await userEvent.tab()
    await expect.poll(() => input("price").value).toBe("$2,000.00")
    await userEvent.click(part("price", "decrement"))
    await expect.poll(() => input("price").value).toBe("$1,999.00")
  })

  it("the scrub area's label names the input and focuses it, alone and in a field", async () => {
    mounted = await mount(Example)
    for (const field of ["quantity", "seats"] as const) {
      const label = part(field, "scrub-area").querySelector("label")!
      expect(label.control).toBe(input(field))
      await userEvent.click(label)
      await expect.poll(() => document.activeElement).toBe(input(field))
      ;(document.activeElement as HTMLElement).blur()
    }
  })

  it("a drag across the scrub area changes the value and shows the cursor over the pointer", async () => {
    revoke = grantPointerLock()
    mounted = await mount(Example)
    const { x, y } = centreOf(part("quantity", "scrub-area").querySelector("label")!)
    await mouse("mouseMoved", x, y)
    expect(cursor()).toBeNull()
    await mouse("mousePressed", x, y)
    await expect.poll(() => cursor()?.style.transform ?? "").not.toBe("")
    expect(document.activeElement).toBe(input("quantity"))
    expect(part("quantity", "group").hasAttribute("data-scrubbing")).toBe(true)
    await expect.poll(() => centreOf(cursor()!)).toEqual({ x, y })
    const icon = cursor()!.querySelector("svg")!.getBoundingClientRect()
    expect([icon.width, icon.height]).toEqual([26, 14])
    expect(getComputedStyle(cursor()!).filter).toContain("drop-shadow")
    expect(getComputedStyle(cursor()!).backgroundColor).toBe("rgba(0, 0, 0, 0)")

    await mouse("mouseMoved", x + 8, y)
    await expect.poll(() => input("quantity").value).toBe("13")
    await expect.poll(() => centreOf(cursor()!)).toEqual({ x: x + 8, y })
    await mouse("mouseMoved", x + 5, y)
    await expect.poll(() => input("quantity").value).toBe("10")
    expect(committed()).toBe("null")

    await mouse("mouseReleased", x + 5, y)
    await expect.poll(cursor).toBeNull()
    expect(part("quantity", "group").hasAttribute("data-scrubbing")).toBe(false)
    await expect.poll(committed).toBe("10")
  })

  it("a vertical scrub area goes up as the pointer does, past its pixel sensitivity, without a pointer lock too", async () => {
    mounted = await mount(Example)
    const { x, y } = centreOf(part("seats", "scrub-area").querySelector("label")!)
    await mouse("mouseMoved", x, y)
    await mouse("mousePressed", x, y)
    await expect.poll(() => part("seats", "group").hasAttribute("data-scrubbing")).toBe(true)
    await mouse("mouseMoved", x + 20, y - 3)
    await mounted.settle()
    expect(input("seats").value).toBe("0")
    await mouse("mouseMoved", x + 20, y - 9)
    await expect.poll(() => input("seats").value).toBe("6")
    expect(cursor()).toBeNull()
    await mouse("mouseReleased", x + 20, y - 9)
    await expect.poll(() => part("seats", "group").hasAttribute("data-scrubbing")).toBe(false)
  })

  it("a disabled button does nothing while the other one steps", async () => {
    mounted = await mount(Example)
    await userEvent.click(part("seats", "decrement"), { force: true })
    await userEvent.click(part("seats", "increment"))
    await expect.poll(() => input("seats").value).toBe("1")
  })

  it("a disabled field takes no press, no drag and no focus, and submits nothing", async () => {
    mounted = await mount(Example)
    const group = part("locked", "group")
    expect(getComputedStyle(group).opacity).toBe("0.64")
    expect(getComputedStyle(group).pointerEvents).toBe("none")
    expect(input("locked").disabled).toBe(true)
    await userEvent.click(part("locked", "increment"), { force: true })
    const { x, y } = centreOf(part("locked", "scrub-area").querySelector("label")!)
    await mouse("mouseMoved", x, y)
    await mouse("mousePressed", x, y)
    await mouse("mouseMoved", x + 10, y)
    await mouse("mouseReleased", x + 10, y)
    await mounted.settle()
    expect(input("locked").value).toBe("42")
    expect(document.activeElement).not.toBe(input("locked"))
    expect(formValue("locked")).toBeNull()
  })
})
