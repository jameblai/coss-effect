import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Frameworks } from "../../docs/src/particles/p-radio-group-1.ts"
import { Particle as WithDisabled } from "../../docs/src/particles/p-radio-group-2.ts"
import { Particle as Plans } from "../../docs/src/particles/p-radio-group-3.ts"
import { Particle as Cards } from "../../docs/src/particles/p-radio-group-4.ts"
import { Particle as InForm } from "../../docs/src/particles/p-radio-group-5.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const group = (name: string) => page.getByRole("radiogroup", { name })
const radio = (name: string) => page.getByRole("radio", { name })
const text = (name: string) => page.getByText(name, { exact: true })

describe("the examples of the radio group page", () => {
  it("p-radio-group-1: a label picks its own radio, and clears the last", async () => {
    mounted = await mount(Frameworks)
    await expect.element(group("Framework")).toBeVisible()
    await expect.element(radio("Next.js")).toBeChecked()
    await text("Astro").click()
    await expect.element(radio("Astro")).toBeChecked()
    await expect.element(radio("Next.js")).not.toBeChecked()
  })

  it("p-radio-group-2: the arrow keys go past the disabled one", async () => {
    mounted = await mount(WithDisabled)
    await expect.element(radio("Vite (disabled)")).toBeDisabled()
    await radio("Next.js").click()
    await userEvent.keyboard("{ArrowDown}")
    await expect.element(radio("Astro")).toBeChecked()
    await expect.element(radio("Astro")).toHaveFocus()
  })

  it("p-radio-group-3: the label beside a radio names it and picks it, and the description doesn't", async () => {
    mounted = await mount(Plans)
    await expect.element(group("Subscription plan")).toBeVisible()
    await text("Advanced tools for professionals.").click()
    await expect.element(radio("Free")).toBeChecked()
    await text("Pro").click()
    await expect.element(radio("Pro")).toBeChecked()
  })

  it("p-radio-group-4: a press anywhere on a card picks it, and takes the highlight there", async () => {
    mounted = await mount(Cards)
    const borders = () =>
      Array.from(document.querySelectorAll("[data-slot=label]"), (card) => getComputedStyle(card).borderTopColor)
    const [picked, plain] = borders()
    expect(picked).not.toBe(plain)
    await text("Receive notifications via text message.").click()
    await expect.element(page.getByRole("radio").last()).toBeChecked()
    expect(borders()).toEqual([plain, picked])
  })

  it("p-radio-group-5: submits the picked one, and waits", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(InForm)
    const submit = page.getByRole("button", { name: "Submit" })
    await expect.element(group("Frameworks")).toBeVisible()
    await text("Vite").click()
    await submit.click()
    await expect.element(page.getByRole("button")).toBeDisabled()
    await expect.poll(() => alert.mock.calls).toEqual([["Selected: vite"]])
    await expect.element(submit).toBeEnabled()
  })
})
