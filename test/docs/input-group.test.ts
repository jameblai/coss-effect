import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as LabelAbove } from "../../docs/src/particles/p-input-group-12.ts"
import { Particle as Message } from "../../docs/src/particles/p-input-group-17.ts"
import { Particle as Amount } from "../../docs/src/particles/p-input-group-6.ts"
import { Particle as Password } from "../../docs/src/particles/p-input-group-7.ts"
import { Particle as CopyUrl } from "../../docs/src/particles/p-input-group-8.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const button = (name: string) => page.getByRole("button", { name })
const field = (name: string) => page.getByRole("textbox", { name })

describe("the examples of the input group page", () => {
  it("p-input-group-6: the arrow keys change the amount", async () => {
    mounted = await mount(Amount)
    const amount = field("Enter the amount")
    await expect.element(amount).toHaveValue("10")
    await amount.click()
    await userEvent.keyboard("{ArrowUp}")
    await expect.element(amount).toHaveValue("11")
    await userEvent.fill(amount, "250")
    await userEvent.tab()
    await expect.element(amount).toHaveValue("250")
  })

  it.each([
    ["p-input-group-7", Password, "Password requirements", "Min. 8 characters"],
    ["p-input-group-12", LabelAbove, "Email information", "We'll use this to send you notifications"]
  ])("%s: explains the field on a hover and on a press", async (_name, Particle, name, text) => {
    mounted = await mount(Particle)
    const popup = page.getByRole("dialog", { name })
    await button(name).hover()
    await expect.element(popup).toHaveTextContent(text)
    await userEvent.unhover(button(name))
    await expect.element(popup).not.toBeInTheDocument()

    await button(name).click()
    await expect.element(popup).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect.element(popup).not.toBeInTheDocument()
  })

  it("p-input-group-12: a press on the label focuses the input", async () => {
    mounted = await mount(LabelAbove)
    await page.getByText("Email", { exact: true }).click()
    await expect.element(field("Email")).toHaveFocus()
  })

  it("p-input-group-8: copies what is typed, and shows a tick for two seconds", async () => {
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

  it("p-input-group-17: one button has a tooltip and a menu, the other a tooltip", async () => {
    mounted = await mount(Message)
    const menu = page.getByRole("menu")
    const tooltip = page.getByText("Add files and more")
    await button("Add files").hover()
    await expect.element(tooltip).toBeVisible()
    await button("Add files").click()
    await expect.element(menu).toBeVisible()
    await expect.element(tooltip).not.toBeVisible()
    await page.getByRole("menuitem", { name: "Create image" }).click()
    await expect.element(menu).not.toBeInTheDocument()

    await button("Send").hover()
    await expect.element(page.getByText("Send", { exact: true })).toBeVisible()
    await expect.element(tooltip).not.toBeVisible()
  })
})
