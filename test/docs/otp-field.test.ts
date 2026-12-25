import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Basic } from "../../docs/src/particles/p-otp-field-1.ts"
import { Particle as Masked } from "../../docs/src/particles/p-otp-field-10.ts"
import { Particle as Large } from "../../docs/src/particles/p-otp-field-2.ts"
import { Particle as Separated } from "../../docs/src/particles/p-otp-field-3.ts"
import { Particle as Labelled } from "../../docs/src/particles/p-otp-field-4.ts"
import { Particle as Normalized } from "../../docs/src/particles/p-otp-field-6.ts"
import { Particle as Validated } from "../../docs/src/particles/p-otp-field-7.ts"
import { Particle as Alphanumeric } from "../../docs/src/particles/p-otp-field-8.ts"
import { Particle as Hinted } from "../../docs/src/particles/p-otp-field-9.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const slots = () => Array.from(document.querySelectorAll<HTMLInputElement>("[data-slot=otp-field-input]"))
const shown = () => slots().map(({ value }) => value || "_").join("")
const invalid = () => slots().map((slot) => slot.getAttribute("aria-invalid") === "true" ? "x" : "_").join("")
const focused = () => slots().indexOf(document.activeElement as HTMLInputElement)
const slot = (name: string) => page.getByRole("textbox", { name })
const text = (name: string) => page.getByText(name, { exact: true })

/** Puts text on the clipboard with a real copy, from an input of the page's own. */
const copy = async (value: string) => {
  const source = document.createElement("input")
  source.value = value
  document.body.append(source)
  source.focus()
  source.select()
  await userEvent.copy()
  source.remove()
}

describe("the examples of the OTP field page", () => {
  it.each(
    [
      ["p-otp-field-1", Basic, "One-time password", "123456", 32],
      ["p-otp-field-2", Large, "One-time password", "1234", 36],
      ["p-otp-field-3", Separated, "Verification code", "123456", 32]
    ] as const
  )("%s: takes a code from its first slot to its last", async (_name, Particle, name, code, size) => {
    mounted = await mount(Particle)
    expect(slots()[0]!.getBoundingClientRect().width).toBe(size)
    await slot(`${name} 1 of ${code.length}`).click()
    await userEvent.keyboard(code)
    await expect.poll(shown).toBe(code)
    await expect.element(slot(`${name} ${code.length} of ${code.length}`)).toHaveFocus()
  })

  it("p-otp-field-4: a press on its label focuses the first slot, and the description is the slots'", async () => {
    mounted = await mount(Labelled)
    await text("Verification code").click()
    await expect.element(slot("Verification code 1 of 4")).toHaveFocus()
    await expect.element(slot("Verification code 2 of 4")).toHaveAccessibleDescription(
      "Enter the 4-digit code sent to your email."
    )
  })

  it.each([
    ["p-otp-field-6", Normalized, "Tier code"],
    ["p-otp-field-7", Validated, "Verification code"],
    ["p-otp-field-8", Alphanumeric, "Recovery code"],
    ["p-otp-field-9", Hinted, "Verification code"],
    ["p-otp-field-10", Masked, "Access code"]
  ])("%s: a press on its label focuses the first slot", async (_name, Particle, name) => {
    mounted = await mount(Particle)
    await expect.element(page.getByRole("group", { name })).toBeVisible()
    await text(name).click()
    await expect.poll(focused).toBe(0)
  })

  it("p-otp-field-6: refuses a digit over 3, marks its slot for a moment and says so", async () => {
    mounted = await mount(Normalized)
    const status = document.querySelector("[aria-live=polite]")!
    await slot("Tier code 1 of 6").click()
    await userEvent.keyboard("12")
    await expect.poll(shown).toBe("12____")
    expect(status.textContent).toBe("")

    await userEvent.keyboard("9")
    await expect.poll(invalid).toBe("__x___")
    expect(shown()).toBe("12____")
    expect(focused()).toBe(2)
    expect(status.textContent).toBe("Unsupported characters were ignored.")
    await expect.poll(invalid).toBe("______")

    await userEvent.keyboard("3")
    await expect.poll(shown).toBe("123___")
    expect(status.textContent).toBe("")
  })

  it("p-otp-field-6: a refused digit leaves the one it was typed over, and a paste keeps what is allowed", async () => {
    mounted = await mount(Normalized)
    await slot("Tier code 1 of 6").click()
    await userEvent.keyboard("12")
    await slot("Tier code 1 of 6").click()
    await userEvent.keyboard("9")
    await expect.poll(() => invalid().includes("x")).toBe(true)
    expect(shown()).toBe("12____")

    await userEvent.keyboard("{ControlOrMeta>}{Backspace}{/ControlOrMeta}")
    await expect.poll(shown).toBe("______")
    await copy("3-2-1")
    await slot("Tier code 1 of 6").click()
    await userEvent.paste()
    await expect.poll(shown).toBe("321___")
    await expect.poll(focused).toBe(3)
  })

  it("p-otp-field-7: judges the code once it is complete, and takes the error away on an edit", async () => {
    mounted = await mount(Validated)
    await expect.element(text("Enter `123456` to pass validation.")).toBeVisible()
    await slot("Verification code 1 of 6").click()
    await userEvent.keyboard("123457")
    await expect.element(page.getByRole("alert")).toHaveTextContent("Code must be 123456.")
    expect(invalid()).toBe("xxxxxx")
    await userEvent.keyboard("{Delete}")
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument()
    expect(invalid()).toBe("______")
    await userEvent.keyboard("6")
    await expect.element(text("Code verified.")).toBeVisible()
  })

  it("p-otp-field-8: takes letters and digits, and no sign", async () => {
    mounted = await mount(Alphanumeric)
    await slot("Recovery code 1 of 6").click()
    await userEvent.keyboard("A7-C9XZ")
    await expect.poll(shown).toBe("A7C9XZ")
  })

  it("p-otp-field-9: hides the hint of the slot that has focus", async () => {
    mounted = await mount(Hinted)
    const hint = (index: number) => getComputedStyle(slots()[index]!, "::placeholder").color
    const visible = hint(1)
    expect(hint(0)).toBe(visible)
    await slot("Verification code 1 of 6").click()
    await expect.poll(() => hint(0)).toBe("rgba(0, 0, 0, 0)")
    expect(hint(1)).toBe(visible)
  })

  it("p-otp-field-10: hides what is typed", async () => {
    mounted = await mount(Masked)
    slots()[0]!.focus()
    await userEvent.keyboard("123456")
    await expect.poll(shown).toBe("123456")
    expect(slots().map(({ type }) => type)).toEqual(Array.from({ length: 6 }, () => "password"))
  })
})
