import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Project } from "../../docs/src/particles/p-card-1.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

describe("the examples of the card page", () => {
  it("p-card-1: picks a framework, and keeps both values when it is submitted", async () => {
    mounted = await mount(Project)
    const name = page.getByRole("textbox", { name: "Name" })
    const framework = page.getByRole("combobox", { name: "Framework" })
    await expect.element(framework).toHaveTextContent("Next.js")
    await userEvent.fill(name, "Apollo")
    await framework.click()
    await page.getByRole("option", { name: "Astro" }).click()
    await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()

    await page.getByRole("button", { name: "Deploy" }).click()
    await mounted.settle()
    await expect.element(framework).toHaveTextContent("Astro")
    await expect.element(name).toHaveValue("Apollo")
    await expect.element(name).toHaveAttribute("value", "Apollo")
  })
})
