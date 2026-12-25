import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as FileActions } from "../../docs/src/particles/p-group-1.ts"
import { Particle as Forks } from "../../docs/src/particles/p-group-11.ts"
import { Particle as MessageComposer } from "../../docs/src/particles/p-group-12.ts"
import { Particle as Subscription } from "../../docs/src/particles/p-group-13.ts"
import { Particle as Payment } from "../../docs/src/particles/p-group-14.ts"
import { Particle as CopyUrl } from "../../docs/src/particles/p-group-2.ts"
import { Particle as SmallFileActions } from "../../docs/src/particles/p-group-3.ts"
import { Particle as LargeFileActions } from "../../docs/src/particles/p-group-4.ts"
import { Particle as DisabledFileActions } from "../../docs/src/particles/p-group-5.ts"
import { Particle as DefaultFileActions } from "../../docs/src/particles/p-group-6.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const button = (name: string) => page.getByRole("button", { name })
const field = (name: string) => page.getByRole("textbox", { name })

describe("the examples of the group page", () => {
  it.each([
    ["p-group-1", FileActions, "Menu", ["Edit", "Archive", "Share", "Delete"]],
    ["p-group-3", SmallFileActions, "Menu", ["Edit", "Archive", "Share", "Delete"]],
    ["p-group-4", LargeFileActions, "Menu", ["Edit", "Archive", "Share", "Delete"]],
    ["p-group-5", DisabledFileActions, "Menu", ["Edit", "Archive", "Share", "Delete"]],
    ["p-group-6", DefaultFileActions, "Menu", ["Edit", "Archive", "Share", "Delete"]],
    ["p-group-13", Subscription, "More options", ["Share link", "Download", "Duplicate"]]
  ])("%s: the last button opens a menu, which a pick closes", async (_name, Particle, trigger, labels) => {
    mounted = await mount(Particle)
    await button(trigger).click()
    const items = page.getByRole("menuitem")
    await expect.poll(() => items.elements().map((item) => item.textContent)).toEqual(labels)
    await items.last().click()
    await expect.element(page.getByRole("menu")).not.toBeInTheDocument()
  })

  it("p-group-2: copies what is typed, and shows a tick for two seconds", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    mounted = await mount(CopyUrl)
    const icon = () => button("Copy").element().querySelector("svg")!.classList
    await button("Copy").hover()
    await expect.element(page.getByText("Copy to clipboard")).toBeVisible()

    await userEvent.fill(field("Url"), "https://coss.com/ui")
    await button("Copy").click()
    await expect.poll(icon).toContain("lucide-check")
    expect(write).toHaveBeenCalledExactlyOnceWith("https://coss.com/ui")
    await expect.poll(icon, { timeout: 3000 }).toContain("lucide-copy")
  })

  it("p-group-11: the last button opens a popover, which Escape closes", async () => {
    mounted = await mount(Forks)
    const popover = page.getByRole("dialog", { name: "Existing forks" })
    await button("Existing forks").click()
    await expect.element(popover.getByText("You don't have any forks of this repository.")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect.element(popover).not.toBeInTheDocument()
  })

  it("p-group-12: the button in the input has a tooltip, with the theme's corners", async () => {
    mounted = await mount(MessageComposer)
    const tooltip = page.getByText("Voice Mode")
    await button("Voice Mode").hover()
    await expect.element(tooltip).toBeVisible()
    const popup = tooltip.element().closest("[data-slot=tooltip-popup]")!
    expect(getComputedStyle(popup).borderRadius).toBe("8px")
    await userEvent.unhover(button("Voice Mode"))
    await expect.element(tooltip).not.toBeVisible()
  })

  it("p-group-14: shows the sign of the currency picked, and takes an amount", async () => {
    mounted = await mount(Payment)
    const currency = page.getByRole("combobox", { name: "Currency" })
    await expect.element(currency).toHaveTextContent("$")
    await currency.click()
    await page.getByRole("option", { name: /Euro/ }).click()
    await expect.element(currency).toHaveTextContent("€")
    await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()

    const amount = field("Enter the amount")
    await amount.click()
    await userEvent.keyboard("{ArrowUp}")
    await expect.element(amount).toHaveValue("11")
  })
})
