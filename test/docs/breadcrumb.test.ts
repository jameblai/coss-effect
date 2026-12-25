import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Collapsed } from "../../docs/src/particles/p-breadcrumb-1.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

describe("the examples of the breadcrumb page", () => {
  it("p-breadcrumb-1: the ellipsis opens a menu with the links left out", async () => {
    mounted = await mount(Collapsed)
    const item = (name: string) => page.getByRole("menuitem", { name })
    await page.getByRole("button", { name: "More pages" }).click()
    await expect.element(item("Docs")).toBeVisible()
    await expect.element(item("Docs")).toHaveAttribute("href", "/docs")
    await expect.element(item("Particles")).toHaveAttribute("href", "/docs#primitives-and-particles")
    await userEvent.keyboard("{Escape}")
    await expect.element(page.getByRole("menu")).not.toBeInTheDocument()
    await expect.element(page.getByRole("button", { name: "More pages" })).toHaveFocus()
  })
})
