import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Palette } from "../../docs/src/particles/p-command-1.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const trigger = page.getByRole("button", { name: /^Open Command Palette/ })
const palette = page.getByRole("dialog", { name: "Command palette" })
const input = page.getByRole("combobox")
const options = page.getByRole("option")

describe("the example of the command page", () => {
  it("p-command-1: finds a command, runs it and starts afresh", async () => {
    mounted = await mount(Palette)
    await trigger.click()
    await expect.element(input).toHaveFocus()
    await expect.element(options).toHaveLength(10)
    await userEvent.keyboard("snip")
    await expect.element(options).toHaveLength(1)
    await expect.element(page.getByText("Suggestions")).not.toBeInTheDocument()
    await userEvent.keyboard("{Enter}")
    await expect.element(palette).not.toBeInTheDocument()

    await trigger.click()
    await expect.element(input).toHaveValue("")
    await userEvent.keyboard("nothing like it")
    await expect.element(palette.getByText("No results found.")).toBeVisible()
  })

  it("p-command-1: opens on its first command again, and its button says that it is open", async () => {
    mounted = await mount(Palette)
    await trigger.click()
    const highlighted = () => document.querySelector("[data-slot=command-item][data-highlighted]")?.textContent
    await expect.poll(highlighted).toBe("Linear⌘L")
    await userEvent.keyboard("{ArrowDown}")
    await expect.poll(highlighted).toBe("Figma⌘F")
    // The palette hides the page from assistive technology, its button included.
    const button = document.querySelector("[data-slot=command-dialog-trigger]")!
    expect(button.getAttribute("aria-expanded")).toBe("true")
    await userEvent.keyboard("{Escape}")
    await expect.element(palette).not.toBeInTheDocument()
    await trigger.click()
    await expect.poll(highlighted).toBe("Linear⌘L")
  })

  it.each(["Control", "Meta"])("p-command-1: %s+J opens the palette, and closes it from its input", async (key) => {
    mounted = await mount(Palette)
    await userEvent.keyboard(`{${key}>}j{/${key}}`)
    await expect.element(input).toHaveFocus()
    await userEvent.keyboard(`{${key}>}j{/${key}}`)
    await expect.element(palette).not.toBeInTheDocument()
  })
})
