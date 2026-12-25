import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Basic } from "../../docs/src/particles/p-context-menu-1.ts"
import { Particle as Links } from "../../docs/src/particles/p-context-menu-2.ts"
import { Particle as Nested } from "../../docs/src/particles/p-context-menu-3.ts"
import { Particle as Checkboxes } from "../../docs/src/particles/p-context-menu-4.ts"
import { Particle as Groups } from "../../docs/src/particles/p-context-menu-5.ts"
import { Particle as Icons } from "../../docs/src/particles/p-context-menu-6.ts"
import { Particle as Radios } from "../../docs/src/particles/p-context-menu-7.ts"
import { Particle as Switches } from "../../docs/src/particles/p-context-menu-8.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const menus = page.getByRole("menu")
const item = (name: string) => page.getByRole("menuitem", { name })
const checkbox = (name: string) => page.getByRole("menuitemcheckbox", { name })
const radio = (name: string) => page.getByRole("menuitemradio", { name })
const rightClick = () => page.getByText("Right click here").click({ button: "right" })

describe("the examples of the context menu page", () => {
  it("p-context-menu-1: opens on a right click alone, and closes on an item", async () => {
    mounted = await mount(Basic)
    await page.getByText("Right click here").click()
    await expect.element(menus).not.toBeInTheDocument()
    await rightClick()
    await item("Reload").click()
    await expect.element(menus).not.toBeInTheDocument()
  })

  it("p-context-menu-2: has links as its items", async () => {
    mounted = await mount(Links)
    await rightClick()
    await expect.element(item("Docs")).toHaveAttribute("href", "/docs")
    await expect.element(item("Particles")).toHaveAttribute("href", "/docs#primitives-and-particles")
  })

  it("p-context-menu-3: opens the submenu, and an item in it closes both", async () => {
    mounted = await mount(Nested)
    await rightClick()
    await item("Share").hover()
    await item("Messages").click()
    await expect.element(menus).not.toBeInTheDocument()
    await rightClick()
    await expect.element(menus).toHaveLength(1)
  })

  it.each([
    ["p-context-menu-4", Checkboxes, "Show hidden files", "Compact view"],
    ["p-context-menu-8", Switches, "Auto save", "Show preview"]
  ])("%s: stays open while its items are turned on and off", async (_name, Particle, on, off) => {
    mounted = await mount(Particle)
    await rightClick()
    await expect.element(checkbox(on)).toBeChecked()
    await checkbox(on).click()
    await checkbox(off).click()
    await expect.element(checkbox(on)).not.toBeChecked()
    await expect.element(checkbox(off)).toBeChecked()
    await expect.element(menus).toBeVisible()
  })

  it("p-context-menu-5: names each group by its label", async () => {
    mounted = await mount(Groups)
    await rightClick()
    await expect.element(page.getByRole("group", { name: "File" }).getByRole("menuitem")).toHaveLength(2)
    await page.getByRole("group", { name: "Share" }).getByRole("menuitem", { name: "Export" }).click()
    await expect.element(menus).not.toBeInTheDocument()
  })

  it("p-context-menu-6: reaches an item with an icon by typing its label", async () => {
    mounted = await mount(Icons)
    await rightClick()
    await expect.element(item("Edit ⌘E")).toBeVisible()
    await userEvent.keyboard("d")
    await expect.element(item("Delete ⌘⌫")).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect.element(menus).not.toBeInTheDocument()
  })

  it("p-context-menu-7: has one theme at a time", async () => {
    mounted = await mount(Radios)
    await rightClick()
    await expect.element(radio("System")).toBeChecked()
    await radio("Light").click()
    await expect.element(radio("Light")).toBeChecked()
    await expect.element(radio("System")).not.toBeChecked()
  })
})
