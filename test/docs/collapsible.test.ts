import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Particle as RecoveryKeys } from "../../docs/src/particles/p-collapsible-1.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

describe("the example of the collapsible page", () => {
  it("p-collapsible-1: shows the recovery keys, with its chevron turned, and hides them again", async () => {
    mounted = await mount(RecoveryKeys)
    const trigger = page.getByRole("button", { name: "Show recovery keys" })
    const turned = () => getComputedStyle(trigger.element().querySelector("svg")!).rotate
    await expect.element(page.getByRole("listitem")).not.toBeInTheDocument()
    await trigger.click()
    await expect.element(page.getByText("3051-7924-9018")).toBeVisible()
    expect(page.getByRole("listitem").elements()).toHaveLength(3)
    expect(turned()).toBe("180deg")
    await trigger.click()
    await expect.element(page.getByRole("listitem")).not.toBeInTheDocument()
    expect(turned()).toBe("none")
  })
})
