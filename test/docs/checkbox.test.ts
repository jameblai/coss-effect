import { afterEach, describe, expect, it, vi } from "vitest"
import { page } from "vitest/browser"
import { Particle as Terms } from "../../docs/src/particles/p-checkbox-1.ts"
import { Particle as Described } from "../../docs/src/particles/p-checkbox-3.ts"
import { Particle as Card } from "../../docs/src/particles/p-checkbox-4.ts"
import { Particle as InForm } from "../../docs/src/particles/p-checkbox-5.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const checkbox = page.getByRole("checkbox")
const text = (name: string) => page.getByText(name, { exact: true })

describe("the examples of the checkbox page", () => {
  it("p-checkbox-1: a press on the label checks it, and another clears it", async () => {
    mounted = await mount(Terms)
    await expect.element(checkbox).toHaveAccessibleName("Accept terms and conditions")
    await expect.element(checkbox).not.toBeChecked()
    await text("Accept terms and conditions").click()
    await expect.element(checkbox).toBeChecked()
    await text("Accept terms and conditions").click()
    await expect.element(checkbox).not.toBeChecked()
  })

  it("p-checkbox-3: the label beside it names it and clears it, and the description doesn't", async () => {
    mounted = await mount(Described)
    await expect.element(checkbox).toHaveAccessibleName("Accept terms and conditions")
    await text("By clicking this checkbox, you agree to the terms and conditions.").click()
    await expect.element(checkbox).toBeChecked()
    await text("Accept terms and conditions").click()
    await expect.element(checkbox).not.toBeChecked()
  })

  it("p-checkbox-4: a press anywhere on the card clears it, and the card loses its highlight", async () => {
    mounted = await mount(Card)
    const card = document.querySelector<HTMLElement>("[data-slot=label]")!
    const highlight = getComputedStyle(card).borderTopColor
    await text("You can enable or disable notifications at any time.").click()
    await expect.element(checkbox).not.toBeChecked()
    expect(getComputedStyle(card).borderTopColor).not.toBe(highlight)
  })

  it("p-checkbox-5: submits whether the terms are accepted, and waits", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(InForm)
    const submit = page.getByRole("button", { name: "Submit" })
    await submit.click()
    await expect.element(page.getByRole("button")).toBeDisabled()
    await expect.poll(() => alert.mock.calls).toEqual([["Terms: yes"]])
    await expect.element(submit).toBeEnabled()
    await text("Accept terms and conditions").click()
    await submit.click()
    await expect.poll(() => alert.mock.calls).toEqual([["Terms: yes"], ["Terms: no"]])
  })
})
