import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Formatting } from "../../docs/src/particles/p-toolbar-1.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const button = (name: string) => page.getByRole("button", { name })
const font = page.getByRole("combobox", { name: "Font" })
const popups = () =>
  Array.from(document.querySelectorAll("[data-slot=tooltip-popup]"))
    .filter((popup) => popup.checkVisibility()).map((popup) => popup.textContent)

describe("the example of the toolbar page", () => {
  it("p-toolbar-1: has one alignment, and a font to choose", async () => {
    mounted = await mount(Formatting)
    await expect.element(button("Align left")).toHaveAttribute("aria-pressed", "true")
    await button("Align right").click()
    await expect.element(button("Align right")).toHaveAttribute("aria-pressed", "true")
    await expect.element(button("Align left")).toHaveAttribute("aria-pressed", "false")

    await font.click()
    await page.getByRole("option", { name: "Times New Roman" }).click()
    await expect.element(font).toHaveTextContent("Times New Roman")
    await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
  })

  it("p-toolbar-1: is one tab stop, and names each control in a tooltip", async () => {
    mounted = await mount(Formatting)
    await userEvent.tab()
    await expect.element(button("Align left")).toHaveFocus()
    await expect.poll(popups).toEqual(["Align left"])
    await userEvent.keyboard("{ArrowRight}")
    await expect.element(button("Align center")).toHaveFocus()
    await expect.poll(popups).toEqual(["Align center"])
    await userEvent.keyboard("{End}")
    await expect.element(button("Save")).toHaveFocus()
    await expect.poll(popups).toEqual([])

    await font.hover()
    await expect.poll(popups).toEqual(["Select a different font"])
    await userEvent.hover(button("Format as percent"))
    await expect.poll(popups).toEqual(["Format as percent"])
  })

  it("p-toolbar-1: the tooltip of the font goes as its list opens over it", async () => {
    mounted = await mount(Formatting)
    await font.hover()
    await expect.poll(popups).toEqual(["Select a different font"])
    await font.click()
    await expect.element(page.getByRole("option", { name: "Arial" })).toBeVisible()
    expect(popups()).toEqual([])
    // The pointer comes to rest again, longer than a tooltip waits.
    await userEvent.hover(page.getByRole("option", { name: "Helvetica" }))
    await expect(vi.waitUntil(() => popups().length > 0, { timeout: 1000 })).rejects.toThrow()
  })
})
