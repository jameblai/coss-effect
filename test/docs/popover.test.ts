import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as PasswordRequirements } from "../../docs/src/particles/p-input-group-7.ts"
import { Particle as Feedback } from "../../docs/src/particles/p-popover-1.ts"
import { Particle as Notifications } from "../../docs/src/particles/p-popover-2.ts"
import { Particle as SharedPopover } from "../../docs/src/particles/p-popover-3.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

describe("the examples of the popover page", () => {
  it("p-popover-1: keeps a draft when it closes, and closes when the feedback is sent", async () => {
    mounted = await mount(Feedback)
    const trigger = page.getByRole("button", { name: "Open Popover" })
    const popover = page.getByRole("dialog", { name: "Send us feedback" })
    const feedback = popover.getByRole("textbox", { name: "Send feedback" })
    await trigger.click()
    await feedback.fill("More examples")
    await userEvent.keyboard("{Escape}")
    await expect.element(popover).not.toBeInTheDocument()
    await trigger.click()
    await expect.element(feedback).toHaveValue("More examples")
    await popover.getByRole("button", { name: "Send feedback" }).click()
    await expect.element(popover).not.toBeInTheDocument()
    await trigger.click()
    await expect.element(feedback).toHaveValue("")
  })

  it("p-popover-2: both buttons in it close it", async () => {
    mounted = await mount(Notifications)
    const popover = page.getByRole("dialog", { name: "Notifications" })
    for (const button of [0, 1]) {
      await page.getByRole("button", { name: "Open Popover" }).click()
      await popover.getByRole("button", { name: "Close" }).nth(button).click()
      await expect.element(popover).not.toBeInTheDocument()
    }
  })

  it("p-input-group-7: the requirements show on hover, and stay after a press", async () => {
    mounted = await mount(PasswordRequirements)
    const trigger = page.getByRole("button", { name: "Password requirements" })
    const popover = page.getByRole("dialog", { name: "Password requirements" })
    await userEvent.hover(trigger)
    await expect.element(popover).toHaveTextContent("Min. 8 characters")
    await userEvent.hover(document.body, { position: { x: 5, y: 200 } })
    await expect.element(popover).not.toBeInTheDocument()
    await trigger.click()
    await userEvent.hover(document.body, { position: { x: 5, y: 200 } })
    await mounted.settle()
    await expect.element(popover).toBeVisible()
  })

  it("p-popover-3: one popup moves between the two buttons, with the content of each", async () => {
    mounted = await mount(SharedPopover)
    await page.getByRole("button", { name: "Notifications" }).click()
    await expect.element(page.getByRole("dialog", { name: "Notifications" })).toBeVisible()
    const popup = document.querySelector("[data-slot=popover-popup]")
    await page.getByRole("button", { name: "Profile" }).click()
    const profile = page.getByRole("dialog", { name: "Profile" })
    await expect.element(profile.getByRole("heading", { name: "Mark Andersson" })).toBeVisible()
    expect(profile.element()).toBe(popup)
    await profile.getByRole("button", { name: "Log out" }).click()
    await expect.element(profile).not.toBeInTheDocument()
  })
})
