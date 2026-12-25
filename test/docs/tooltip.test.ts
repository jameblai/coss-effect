import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as HelpfulHint } from "../../docs/src/particles/p-tooltip-1.ts"
import { Particle as GroupedHints } from "../../docs/src/particles/p-tooltip-2.ts"
import { Particle as SharedHint } from "../../docs/src/particles/p-tooltip-3.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const leave = () => userEvent.hover(document.body, { position: { x: 400, y: 5 } })

describe("the examples of the tooltip page", () => {
  it("p-tooltip-1: shows the hint on hover, and hides it when the pointer leaves", async () => {
    mounted = await mount(HelpfulHint)
    const hint = page.getByText("Helpful hint")
    await expect.element(hint).not.toBeVisible()
    await userEvent.hover(page.getByRole("button", { name: "Hover me" }))
    await expect.element(hint).toBeVisible()
    await leave()
    await expect.element(hint).not.toBeVisible()
  })

  it("p-tooltip-2: once one hint shows, the next opens in its place without the wait", async () => {
    mounted = await mount(GroupedHints)
    const hint = (text: string) => page.getByText(text, { exact: true })
    await userEvent.hover(page.getByRole("button", { name: "Toggle bold" }))
    await expect.element(hint("Bold")).toBeVisible()
    const start = performance.now()
    await userEvent.hover(page.getByRole("button", { name: "Toggle italic" }))
    await expect.element(hint("Italic")).toBeVisible()
    // On its own it would wait 600 milliseconds.
    expect(performance.now() - start).toBeLessThan(500)
    await expect.element(hint("Bold")).not.toBeVisible()

    const italic = page.getByRole("button", { name: "Toggle italic" })
    await italic.click()
    await expect.element(italic).toHaveAttribute("aria-pressed", "true")
    await expect.element(page.getByRole("button", { name: "Toggle bold" })).toHaveAttribute("aria-pressed", "true")
  })

  it("p-tooltip-3: one hint follows the pointer from item to item", async () => {
    mounted = await mount(SharedHint)
    const popup = () => document.querySelector<HTMLElement>("[data-slot=tooltip-popup]")!
    await userEvent.hover(page.getByRole("button", { name: "Toggle bold" }))
    await expect.element(page.getByText("Make text bold")).toBeVisible()
    let hidden = false
    const observer = new MutationObserver(() => {
      hidden ||= popup().hasAttribute("data-closed")
    })
    observer.observe(popup(), { attributes: true })
    // The gap between the two items is on the way, and the pointer stops in it.
    const bold = page.getByRole("button", { name: "Toggle bold" }).element().getBoundingClientRect()
    await userEvent.hover(document.body, { position: { x: bold.right + 1, y: bold.top + 10 } })
    await userEvent.hover(page.getByRole("button", { name: "Toggle italic" }))
    await expect.element(page.getByText("Apply italic formatting to text")).toBeVisible()
    observer.disconnect()
    expect(hidden).toBe(false)
    expect(document.querySelectorAll("[data-slot=tooltip-popup]")).toHaveLength(1)

    const italic = page.getByRole("button", { name: "Toggle italic" })
    await italic.click()
    await expect.element(italic).toHaveAttribute("aria-pressed", "true")
  })
})
