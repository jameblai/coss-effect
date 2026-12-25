import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Player } from "../../docs/src/particles/p-menu-1.ts"
import { Particle as OnHover } from "../../docs/src/particles/p-menu-2.ts"
import { Particle as Checkboxes } from "../../docs/src/particles/p-menu-3.ts"
import { Particle as Radios } from "../../docs/src/particles/p-menu-4.ts"
import { Particle as Links } from "../../docs/src/particles/p-menu-5.ts"
import { Particle as Groups } from "../../docs/src/particles/p-menu-6.ts"
import { Particle as Nested } from "../../docs/src/particles/p-menu-7.ts"
import { Particle as CloseOnClick } from "../../docs/src/particles/p-menu-8.ts"
import { Particle as Switches } from "../../docs/src/particles/p-menu-9.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const trigger = page.getByRole("button", { name: "Open menu" })
const menus = page.getByRole("menu")
const item = (name: string) => page.getByRole("menuitem", { name })
const checkbox = (name: string) => page.getByRole("menuitemcheckbox", { name })
const radio = (name: string) => page.getByRole("menuitemradio", { name })

describe("the examples of the menu page", () => {
  it("p-menu-1: keeps its options and one sort, and closes from the second submenu", async () => {
    mounted = await mount(Player)
    await trigger.click()
    await checkbox("Shuffle").click()
    await checkbox("Repeat").click()
    await checkbox("Shuffle").click()
    await checkbox("Auto save").click()
    await radio("Artist").click()
    await radio("Title").click()
    await expect.element(item("Pause ⇧⌘P")).toHaveAttribute("aria-disabled", "true")
    await expect.element(checkbox("Enhanced Audio")).toHaveAttribute("aria-disabled", "true")

    await item("Add to Playlist").hover()
    await item("Rock").hover()
    await item("Grunge").click()
    await expect.element(menus).not.toBeInTheDocument()

    await trigger.click()
    await expect.element(menus).toHaveLength(1)
    await expect.element(checkbox("Shuffle")).not.toBeChecked()
    await expect.element(checkbox("Repeat")).toBeChecked()
    await expect.element(checkbox("Auto save")).toBeChecked()
    await expect.element(radio("Artist")).not.toBeChecked()
    await expect.element(radio("Title")).toBeChecked()
  })

  it("p-menu-2: opens when the pointer rests on the button, and closes when it leaves", async () => {
    mounted = await mount(OnHover)
    await page.getByRole("button", { name: "Hover me" }).hover()
    await expect.element(item("Item two")).toBeVisible()
    await userEvent.hover(document.documentElement, { position: { x: 600, y: 400 } })
    await expect.element(menus).not.toBeInTheDocument()
  })

  it("p-menu-3: stays open while its items are ticked", async () => {
    mounted = await mount(Checkboxes)
    await trigger.click()
    await expect.element(checkbox("Auto save")).toBeChecked()
    await checkbox("Notifications").click()
    await checkbox("Auto save").click()
    await expect.element(checkbox("Notifications")).toBeChecked()
    await expect.element(checkbox("Auto save")).not.toBeChecked()
    await expect.element(menus).toBeVisible()
  })

  it("p-menu-9: turns its switches on and off", async () => {
    mounted = await mount(Switches)
    await trigger.click()
    await expect.element(checkbox("Dark mode")).toBeChecked()
    await checkbox("Notifications").click()
    await checkbox("Dark mode").click()
    await expect.element(checkbox("Notifications")).toBeChecked()
    await expect.element(checkbox("Dark mode")).not.toBeChecked()
    await expect.element(checkbox("Auto save")).toBeChecked()
  })

  it("p-menu-4: has one theme at a time", async () => {
    mounted = await mount(Radios)
    await trigger.click()
    await expect.element(radio("System")).toBeChecked()
    await radio("Dark").click()
    await expect.element(radio("Dark")).toBeChecked()
    await expect.element(radio("System")).not.toBeChecked()
  })

  it("p-menu-5: has links as its items", async () => {
    mounted = await mount(Links)
    await trigger.click()
    await expect.element(item("Docs")).toHaveAttribute("href", "/docs")
    await expect.element(item("Particles")).toHaveAttribute("href", "/docs#primitives-and-particles")
  })

  it("p-menu-6: names each group by its label", async () => {
    mounted = await mount(Groups)
    await trigger.click()
    await expect.element(page.getByRole("group", { name: "Account" }).getByRole("menuitem")).toHaveLength(2)
    await page.getByRole("group", { name: "Support" }).getByRole("menuitem", { name: "Contact" }).click()
    await expect.element(menus).not.toBeInTheDocument()
  })

  it("p-menu-7: opens the submenu, and an item in it closes both", async () => {
    mounted = await mount(Nested)
    await trigger.click()
    await item("More").hover()
    await item("Sub item B").click()
    await expect.element(menus).not.toBeInTheDocument()
    await trigger.click()
    await expect.element(menus).toHaveLength(1)
  })

  it("p-menu-8: closes on a click", async () => {
    mounted = await mount(CloseOnClick)
    await trigger.click()
    await item("Settings").click()
    await expect.element(menus).not.toBeInTheDocument()
  })
})
