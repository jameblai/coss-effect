import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Particle as Default } from "../../docs/src/particles/p-toggle-1.ts"
import { Particle as Outline } from "../../docs/src/particles/p-toggle-2.ts"
import { Particle as Bold } from "../../docs/src/particles/p-toggle-3.ts"
import { Particle as Small } from "../../docs/src/particles/p-toggle-4.ts"
import { Particle as Large } from "../../docs/src/particles/p-toggle-5.ts"
import { Particle as Formats } from "../../docs/src/particles/p-toggle-7.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const toggle = (name: string, pressed: boolean) => page.getByRole("button", { name, pressed })

describe("the examples of the toggle page", () => {
  it.each([
    ["p-toggle-1", "Toggle", Default],
    ["p-toggle-2", "Outline Toggle", Outline],
    ["p-toggle-3", "Toggle bold", Bold],
    ["p-toggle-4", "Small", Small],
    ["p-toggle-5", "Large", Large]
  ])("%s: a click turns it on, and another off", async (_name, label, Particle) => {
    mounted = await mount(Particle)
    await toggle(label, false).click()
    await expect.element(toggle(label, true)).toBeVisible()
    await toggle(label, true).click()
    await expect.element(toggle(label, false)).toBeVisible()
  })

  it("p-toggle-7: each toggle keeps its own value", async () => {
    mounted = await mount(Formats)
    await toggle("Toggle bold", false).click()
    await toggle("Toggle underline", false).click()
    await expect.element(toggle("Toggle underline", true)).toBeVisible()
    await expect.element(toggle("Toggle bold", true)).toBeVisible()
    await toggle("Toggle italic", false).click()
    await toggle("Toggle bold", true).click()
    await expect.element(toggle("Toggle bold", false)).toBeVisible()
    await expect.element(toggle("Toggle italic", true)).toBeVisible()
    await expect.element(toggle("Toggle underline", true)).toBeVisible()
  })
})
