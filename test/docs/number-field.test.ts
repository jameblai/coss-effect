import { afterEach, describe, expect, it, vi } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { Particle as Basic } from "../../docs/src/particles/p-number-field-1.ts"
import { Particle as InForm } from "../../docs/src/particles/p-number-field-10.ts"
import { Particle as Small } from "../../docs/src/particles/p-number-field-2.ts"
import { Particle as Large } from "../../docs/src/particles/p-number-field-3.ts"
import { Particle as Labelled } from "../../docs/src/particles/p-number-field-5.ts"
import { Particle as Scrubbed } from "../../docs/src/particles/p-number-field-6.ts"
import { Particle as InRange } from "../../docs/src/particles/p-number-field-7.ts"
import { Particle as Formatted } from "../../docs/src/particles/p-number-field-8.ts"
import { Particle as Stepped } from "../../docs/src/particles/p-number-field-9.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const input = (name: string) => page.getByRole("textbox", { name })
const button = (name: string) => page.getByRole("button", { name })
const text = (name: string) => page.getByText(name, { exact: true })
const decrease = button("Decrease")
const increase = button("Increase")

describe("the examples of the number field page", () => {
  it.each([["p-number-field-1", Basic, 32], ["p-number-field-2", Small, 28], ["p-number-field-3", Large, 36]] as const)(
    "%s: steps with its buttons and keeps what is typed, at its own size",
    async (_name, Particle, height) => {
      mounted = await mount(Particle)
      const group = page.getByRole("group").element()
      expect(group.getBoundingClientRect().height).toBe(height)
      await increase.click()
      await expect.element(input("Quantity")).toHaveValue("1")
      await decrease.click()
      await decrease.click()
      await expect.element(input("Quantity")).toHaveValue("-1")
      await userEvent.fill(input("Quantity"), "12")
      await increase.click()
      await expect.element(input("Quantity")).toHaveValue("13")
    }
  )

  it("p-number-field-5: a press on its label focuses the input", async () => {
    mounted = await mount(Labelled)
    await text("Quantity").click()
    await expect.element(input("Quantity")).toHaveFocus()
    await userEvent.keyboard("{ArrowUp}")
    await expect.element(input("Quantity")).toHaveValue("1")
  })

  it("p-number-field-6: a drag across its label changes the value", async () => {
    mounted = await mount(Scrubbed)
    const box = text("Quantity").element().getBoundingClientRect()
    const x = Math.round(box.left + box.width / 2)
    const y = Math.round(box.top + box.height / 2)
    const mouse = (type: "mouseMoved" | "mousePressed" | "mouseReleased", x: number, buttons: number) =>
      cdp().send("Input.dispatchMouseEvent", {
        type,
        x,
        y,
        button: type === "mouseMoved" && buttons === 0 ? "none" : "left",
        buttons,
        clickCount: 1
      })
    await mouse("mouseMoved", x, 0)
    await mouse("mousePressed", x, 1)
    await expect.element(input("Quantity")).toHaveFocus()
    await mouse("mouseMoved", x + 20, 1)
    await expect.element(input("Quantity")).toHaveValue("20")
    await mouse("mouseMoved", x + 5, 1)
    await expect.element(input("Quantity")).toHaveValue("5")
    await mouse("mouseReleased", x + 5, 0)
  })

  it("p-number-field-7: stops at both ends of its range", async () => {
    mounted = await mount(InRange)
    await input("Quantity").click()
    await userEvent.keyboard("{End}")
    await expect.element(input("Quantity")).toHaveValue("10")
    await expect.element(increase).toHaveAttribute("data-disabled")
    await userEvent.fill(input("Quantity"), "-3")
    await userEvent.tab()
    await expect.element(input("Quantity")).toHaveValue("0")
    await expect.element(decrease).toHaveAttribute("data-disabled")
  })

  it("p-number-field-8: writes the amount in dollars, and reads one", async () => {
    mounted = await mount(Formatted)
    await expect.element(input("Amount in USD")).toHaveValue("$0.00")
    await userEvent.fill(input("Amount in USD"), "1234.5")
    await userEvent.tab()
    await expect.element(input("Amount in USD")).toHaveValue("$1,234.50")
    await increase.click()
    await expect.element(input("Amount in USD")).toHaveValue("$1,235.50")
  })

  it("p-number-field-9: each field has a step and a value of its own", async () => {
    mounted = await mount(Stepped)
    await increase.first().click()
    await expect.element(input("Step 10")).toHaveValue("10")
    await expect.element(input("Step 0.1")).toHaveValue("0")
    await increase.last().click()
    await increase.last().click()
    await increase.last().click()
    await expect.element(input("Step 0.1")).toHaveValue("0.3")
    await expect.element(input("Step 10")).toHaveValue("10")
  })

  it("p-number-field-10: submits the quantity, and asks for one when it is empty", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(InForm)
    await userEvent.fill(input("Quantity"), "")
    await button("Submit").click()
    await expect.element(page.getByRole("alert")).toHaveTextContent("Please enter a quantity.")
    await expect.element(input("Quantity")).toHaveFocus()

    await userEvent.fill(input("Quantity"), "500")
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument()
    await button("Submit").click()
    await expect.element(input("Quantity")).toHaveValue("100")
    await expect.poll(() => document.querySelector<HTMLButtonElement>("[type=submit]")!.disabled).toBe(true)
    await expect.poll(() => alert.mock.calls).toEqual([["Quantity: 100"]])
    await expect.element(button("Submit")).toBeEnabled()
  })
})
