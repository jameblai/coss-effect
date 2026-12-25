import { FieldError, FieldLegend, FieldRoot } from "#ui/field"
import { OTPFieldInput, OTPFieldRoot, OTPFieldSeparator } from "#ui/otp-field"
import { Redacted, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, OTPField } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Code = Schema.Redacted(Schema.String)

const Message = UiSchema.TaggedEnum({
  UpdatedCode: { value: Code },
  CompletedCode: { value: Code },
  RejectedCharacters: { value: Code },
  UpdatedRecoveryCode: { value: Code }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ code: Code, recovery: Code, completions: Schema.Number, rejections: Schema.Number }),
  message: Message
}).make({
  init: () => ({ code: Redacted.make(""), recovery: Redacted.make("A7"), completions: 0, rejections: 0 }),
  update: {
    UpdatedCode: ($, { value }) => $.evolve({ code: value }),
    CompletedCode: ($) => $.evolve({ completions: $.model.completions + 1 }),
    RejectedCharacters: ($) => $.evolve({ rejections: $.model.rejections + 1 }),
    UpdatedRecoveryCode: ($, { value }) => $.evolve({ recovery: Redacted.make(Redacted.value(value).toUpperCase()) })
  },
  view: (h, model) => {
    const code = Redacted.value(model.code)
    const invalid = code.length === 6 && code !== "123456"
    return h.form.class("flex flex-col gap-6 p-10").children(
      h.output.children(`completed ${model.completions}, rejected ${model.rejections}`),
      Field(h, {
        props: { invalid },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLegend(h, field).children(h.label.attr("for", "code").children("Verification code")),
            OTPField(h, {
              props: { id: "code", value: model.code, length: 6, name: "code", disabled: field.disabled },
              onEmit: {
                Updated: ({ value }) => Message.UpdatedCode({ value }),
                Completed: ({ value }) => Message.CompletedCode({ value }),
                Rejected: ({ value }) => Message.RejectedCharacters({ value })
              },
              view: (otpField) => {
                const slots = (from: number, to: number) =>
                  Array.from({ length: to - from }, (_, offset) =>
                    OTPFieldInput(h, otpField, { index: from + offset, element: field.member(h.input) }))
                return OTPFieldRoot(h, otpField, { element: field.group(h.div) }).children(
                  slots(0, 3),
                  OTPFieldSeparator(h),
                  slots(3, 6)
                )
              }
            }),
            FieldError(h, field)?.children("Code must be 123456.")
          )
      }),
      OTPField(h, {
        key: "recovery",
        props: { value: model.recovery, length: 4, name: "recovery", validationType: "alphanumeric", mask: true },
        onEmit: {
          Updated: ({ value }) => Message.UpdatedRecoveryCode({ value }),
          Completed: () => undefined,
          Rejected: () => undefined
        },
        view: (otpField) =>
          OTPFieldRoot(h, otpField, { size: "lg" }).attrs({ id: "recovery", "aria-label": "Recovery code" }).children(
            [0, 1, 2, 3].map((index) => OTPFieldInput(h, otpField, { index }))
          )
      }),
      OTPField(h, {
        key: "locked",
        props: { value: Redacted.make("12"), length: 4, name: "locked", disabled: true },
        onEmit: { Updated: () => undefined, Completed: () => undefined, Rejected: () => undefined },
        view: (otpField) =>
          OTPFieldRoot(h, otpField).attrs({ id: "locked", "aria-label": "Locked code" }).children(
            [0, 1, 2, 3].map((index) => OTPFieldInput(h, otpField, { index }))
          )
      })
    )
  }
})

const slotsIn = (root: Element) => Array.from(root.querySelectorAll<HTMLInputElement>("[data-slot=otp-field-input]"))
const codeRoot = () => document.querySelector("[data-slot=field] [data-slot=otp-field]")!
const slots = () => slotsIn(codeRoot())
const recovery = () => slotsIn(document.querySelector("#recovery")!)
const shown = (inputs: ReadonlyArray<HTMLInputElement>) => inputs.map((slot) => slot.value || "_").join("")
const focusedSlot = () => slots().indexOf(document.activeElement as HTMLInputElement)
const reported = () => document.querySelector("output")!.textContent
const formValue = (name: string) => new FormData(document.querySelector("form")!).get(name)

/** Puts text on the clipboard with a real copy, from an input of the page's own. */
const copy = async (text: string) => {
  const source = document.createElement("input")
  source.value = text
  document.body.append(source)
  source.focus()
  source.select()
  await userEvent.copy()
  source.remove()
}

describe("otp-field", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const typed = async (text: string) => {
    mounted = await mount(Example)
    await userEvent.click(slots()[0]!)
    await expect.poll(focusedSlot).toBe(0)
    await userEvent.keyboard(text)
    await expect.poll(() => shown(slots())).toBe(text.padEnd(6, "_"))
    await expect.poll(focusedSlot).toBe(Math.min(text.length, 5))
  }

  it("is laid out as a row of square slots, with the separator between its groups", async () => {
    mounted = await mount(Example)
    const boxes = slots().map((slot) => slot.getBoundingClientRect())
    expect(boxes.map((box) => [box.width, box.height])).toEqual(Array.from({ length: 6 }, () => [32, 32]))
    expect(boxes[1]!.left - boxes[0]!.right).toBe(8)
    const separator = codeRoot().querySelector("[data-slot=separator]")!.getBoundingClientRect()
    expect([separator.width, separator.height]).toEqual([12, 2])
    expect(separator.left - boxes[2]!.right).toBe(8)
    expect(boxes[3]!.left - separator.right).toBe(8)
    expect(recovery()[0]!.getBoundingClientRect().width).toBe(36)
  })

  it("moves on with each character, and reports and submits the whole code", async () => {
    await typed("123")
    expect(formValue("code")).toBe("123")
    expect(codeRoot().hasAttribute("data-complete")).toBe(false)
    await userEvent.keyboard("456")
    await expect.poll(() => shown(slots())).toBe("123456")
    await expect.poll(reported).toBe("completed 1, rejected 0")
    expect(codeRoot().hasAttribute("data-complete")).toBe(true)
    expect(formValue("code")).toBe("123456")
    expect(document.querySelector("[data-slot=field-error]")).toBeNull()
  })

  it("marks every slot when the code is wrong, until it is edited", async () => {
    await typed("654321")
    await expect.poll(() => document.querySelector("[data-slot=field-error]")?.textContent).toBe("Code must be 123456.")
    await expect.poll(() => slots().every((slot) => slot.getAttribute("aria-invalid") === "true")).toBe(true)
    await userEvent.keyboard("{Backspace}")
    await expect.poll(() => shown(slots())).toBe("65432_")
    await expect.poll(() => slots().some((slot) => slot.hasAttribute("aria-invalid"))).toBe(false)
  })

  it("refuses a character it doesn't take", async () => {
    mounted = await mount(Example)
    await userEvent.click(slots()[0]!)
    await userEvent.keyboard("x")
    await expect.poll(reported).toBe("completed 0, rejected 1")
    expect(shown(slots())).toBe("______")
    expect(focusedSlot()).toBe(0)
  })

  it("moves with the arrow keys, Home and End, never past the first empty slot", async () => {
    await typed("1234")
    await userEvent.keyboard("{ArrowLeft}")
    await expect.poll(focusedSlot).toBe(3)
    await userEvent.keyboard("{ArrowLeft}")
    await expect.poll(focusedSlot).toBe(2)
    await userEvent.keyboard("{Home}")
    await expect.poll(focusedSlot).toBe(0)
    await userEvent.keyboard("{ArrowRight}")
    await expect.poll(focusedSlot).toBe(1)
    await userEvent.keyboard("{End}")
    await expect.poll(focusedSlot).toBe(4)
    await userEvent.keyboard("{ArrowRight}")
    await mounted!.settle()
    expect(focusedSlot()).toBe(4)
  })

  it("replaces a character in place, and removes one with Backspace and Delete, closing the gap", async () => {
    await typed("1234")
    await userEvent.keyboard("{Home}")
    await expect.poll(focusedSlot).toBe(0)
    await userEvent.keyboard("9")
    await expect.poll(() => shown(slots())).toBe("9234__")
    await expect.poll(focusedSlot).toBe(1)
    await userEvent.keyboard("{Delete}")
    await expect.poll(() => shown(slots())).toBe("934___")
    expect(focusedSlot()).toBe(1)
    await userEvent.keyboard("{Backspace}")
    await expect.poll(() => shown(slots())).toBe("94____")
    await expect.poll(focusedSlot).toBe(0)
    await userEvent.keyboard("{ControlOrMeta>}{Backspace}{/ControlOrMeta}")
    await expect.poll(() => shown(slots())).toBe("______")
  })

  it("takes a pasted code whole, without what isn't a digit", async () => {
    mounted = await mount(Example)
    await copy("123-456")
    await userEvent.click(slots()[0]!)
    await expect.poll(focusedSlot).toBe(0)
    await userEvent.paste()
    await expect.poll(() => shown(slots())).toBe("123456")
    await expect.poll(focusedSlot).toBe(5)
    await expect.poll(reported).toBe("completed 1, rejected 1")
  })

  it("pastes from the slot that has focus", async () => {
    await typed("12")
    await copy("89")
    await userEvent.click(slots()[1]!)
    await expect.poll(focusedSlot).toBe(1)
    await userEvent.paste()
    await expect.poll(() => shown(slots())).toBe("189___")
    await expect.poll(focusedSlot).toBe(3)
  })

  it("a press on a later slot goes to the first empty one, and one on the legend's label to the first", async () => {
    await typed("12")
    await userEvent.click(slots()[5]!)
    await expect.poll(focusedSlot).toBe(2)
    await userEvent.click(document.querySelector("[data-slot=field-legend] label")!)
    await expect.poll(focusedSlot).toBe(0)
  })

  it("rings the focused slot above its neighbours", async () => {
    await typed("1")
    const style = getComputedStyle(slots()[1]!)
    expect(style.zIndex).toBe("10")
    expect(style.boxShadow).toContain("0px 0px 0px 3px")
    expect(getComputedStyle(slots()[2]!).boxShadow).not.toContain("0px 0px 0px 3px")
  })

  it("names each slot by the field's legend and its position", async () => {
    mounted = await mount(Example)
    const nameOf = (slot: HTMLElement) =>
      slot.getAttribute("aria-labelledby")!.split(" ").map((id) => {
        const element = document.getElementById(id)!
        return element.getAttribute("aria-label") ?? element.textContent
      }).join(" ")
    expect(nameOf(slots()[1]!)).toBe("Verification code 2 of 6")
    expect(nameOf(recovery()[3]!)).toBe("Recovery code 4 of 4")
  })

  it("hides a masked code, and shows what the consumer stored", async () => {
    mounted = await mount(Example)
    expect(recovery().every((slot) => slot.type === "password")).toBe(true)
    await userEvent.click(recovery()[2]!)
    await userEvent.keyboard("c9")
    await expect.poll(() => shown(recovery())).toBe("A7C9")
    expect(formValue("recovery")).toBe("A7C9")
  })

  it("a disabled field is dimmed, takes no focus and submits nothing", async () => {
    mounted = await mount(Example)
    const root = document.querySelector("#locked")!
    expect(getComputedStyle(root).opacity).toBe("0.64")
    await userEvent.click(slotsIn(root)[0]!, { force: true })
    await mounted.settle()
    expect(slotsIn(root)).not.toContain(document.activeElement)
    expect(shown(slotsIn(root))).toBe("12__")
    expect(formValue("locked")).toBeNull()
  })
})
