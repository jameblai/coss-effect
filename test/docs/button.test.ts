import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Particle as Loading } from "../../docs/src/particles/p-button-41.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

describe("the examples of the button page", () => {
  it("p-button-41: loads for a moment after a press, and can be pressed again", async () => {
    mounted = await mount(Loading)
    const button = page.getByRole("button")
    const spinner = page.getByRole("status", { name: "Loading" })
    await button.click()
    await expect.element(spinner).toBeVisible()
    await expect.element(button).toBeDisabled()
    await expect.element(spinner, { timeout: 8000 }).not.toBeInTheDocument()
    await expect.element(button).toBeEnabled()
  })
})
