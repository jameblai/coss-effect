import { afterEach, describe, expect, it, vi } from "vitest"
import { page } from "vitest/browser"
import { Particle as Marketing } from "../../docs/src/particles/p-switch-1.ts"
import { Particle as Described } from "../../docs/src/particles/p-switch-3.ts"
import { Particle as Card } from "../../docs/src/particles/p-switch-4.ts"
import { Particle as InForm } from "../../docs/src/particles/p-switch-5.ts"
import { Particle as Small } from "../../docs/src/particles/p-switch-6.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const control = page.getByRole("switch")
const text = (name: string) => page.getByText(name, { exact: true })

describe("the examples of the switch page", () => {
  it("p-switch-1: a press on the label turns it on, and another off", async () => {
    mounted = await mount(Marketing)
    await expect.element(control).toHaveAccessibleName("Marketing emails")
    await expect.element(control).not.toBeChecked()
    await text("Marketing emails").click()
    await expect.element(control).toBeChecked()
    await text("Marketing emails").click()
    await expect.element(control).not.toBeChecked()
  })

  it("p-switch-3: the label beside it names it and turns it off, and the description doesn't", async () => {
    mounted = await mount(Described)
    await expect.element(control).toHaveAccessibleName("Marketing emails")
    await text("By enabling marketing emails, you agree to receive emails.").click()
    await expect.element(control).toBeChecked()
    await text("Marketing emails").click()
    await expect.element(control).not.toBeChecked()
  })

  it("p-switch-4: a press anywhere on the card turns it off, and the card loses its highlight", async () => {
    mounted = await mount(Card)
    const card = document.querySelector<HTMLElement>("[data-slot=label]")!
    const highlight = getComputedStyle(card).borderTopColor
    await text("You can enable or disable notifications at any time.").click()
    await expect.element(control).not.toBeChecked()
    expect(getComputedStyle(card).borderTopColor).not.toBe(highlight)
  })

  it("p-switch-5: submits whether the emails are on, and waits", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(InForm)
    const submit = page.getByRole("button", { name: "Submit" })
    await submit.click()
    await expect.element(page.getByRole("button")).toBeDisabled()
    await expect.poll(() => alert.mock.calls).toEqual([["Marketing emails: on"]])
    await expect.element(submit).toBeEnabled()
    await text("Enable marketing emails").click()
    await submit.click()
    await expect.poll(() => alert.mock.calls).toEqual([["Marketing emails: on"], ["Marketing emails: off"]])
  })

  it("p-switch-6: is smaller than the default, and its thumb still crosses the track", async () => {
    mounted = await mount(Small)
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
    const gaps = () => [
      box("[data-slot=switch-thumb]").left - box("[data-slot=switch]").left,
      box("[data-slot=switch]").right - box("[data-slot=switch-thumb]").right
    ]
    expect(box("[data-slot=switch]").height).toBe(14)
    const [near, far] = gaps()
    expect(near).toBe(1)
    await page.getByRole("switch", { name: "Notifications" }).click()
    await expect.element(control).toBeChecked()
    await expect.poll(gaps).toEqual([far, near])
  })
})
