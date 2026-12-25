import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Profile } from "../../docs/src/particles/p-dialog-1.ts"
import { Particle as FromMenu } from "../../docs/src/particles/p-dialog-2.ts"
import { Particle as Nested } from "../../docs/src/particles/p-dialog-3.ts"
import { Particle as Confirmation } from "../../docs/src/particles/p-dialog-4.ts"
import { Particle as Terms } from "../../docs/src/particles/p-dialog-5.ts"
import { Particle as BareFooter } from "../../docs/src/particles/p-dialog-6.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const button = (name: string) => page.getByRole("button", { name })
const dialog = (name: string) => page.getByRole("dialog", { name })
const field = (name: string) => page.getByRole("textbox", { name })

describe("the examples of the dialog page", () => {
  it.each([["p-dialog-1", Profile], ["p-dialog-6", BareFooter]])(
    "%s: saves what is typed, and drops it on Cancel",
    async (_name, Particle) => {
      mounted = await mount(Particle)
      await button("Open Dialog").click()
      await expect.element(field("Name")).toHaveFocus()
      await userEvent.fill(field("Name"), "Maggie Welsh")
      await userEvent.keyboard("{Enter}")
      await expect.element(dialog("Edit profile")).not.toBeInTheDocument()

      await button("Open Dialog").click()
      await expect.element(field("Name")).toHaveValue("Maggie Welsh")
      await userEvent.fill(field("Username"), "@somebody")
      await button("Cancel").click()
      await expect.element(dialog("Edit profile")).not.toBeInTheDocument()

      await button("Open Dialog").click()
      await expect.element(field("Username")).toHaveValue("@maggie.welsh")
    }
  )

  it("p-dialog-2: opens from the menu, which closes", async () => {
    mounted = await mount(FromMenu)
    await button("Open menu").click()
    await page.getByRole("menuitem", { name: "Open dialog" }).click()
    await expect.element(dialog("Settings")).toBeVisible()
    await expect.element(page.getByRole("menu")).not.toBeInTheDocument()
    await dialog("Settings").getByRole("button", { name: "Close" }).last().click()
    await expect.element(dialog("Settings")).not.toBeInTheDocument()
  })

  it("p-dialog-3: Escape closes the nested dialog first", async () => {
    mounted = await mount(Nested)
    await button("Open parent").click()
    await button("Edit details").click()
    await expect.element(dialog("Edit details")).toBeVisible()
    await expect.element(field("Email")).toHaveValue("bora@example.com")
    await userEvent.keyboard("{Escape}")
    await expect.element(dialog("Edit details")).not.toBeInTheDocument()
    await expect.element(dialog("Manage team member")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect.element(dialog("Manage team member")).not.toBeInTheDocument()
  })

  it("p-dialog-4: asks before it drops a message, and not without one", async () => {
    mounted = await mount(Confirmation)
    const compose = dialog("New message")
    const question = page.getByRole("alertdialog", { name: "Discard changes?" })
    await button("Compose").click()
    await userEvent.keyboard("{Escape}")
    await expect.element(compose).not.toBeInTheDocument()

    await button("Compose").click()
    await userEvent.fill(field("Message"), "Hello")
    await button("Cancel").click()
    await expect.element(question).toBeVisible()
    await button("Go back").click()
    await expect.element(question).not.toBeInTheDocument()
    await expect.element(field("Message")).toHaveValue("Hello")

    await userEvent.keyboard("{Escape}")
    await button("Discard").click()
    await expect.element(question).not.toBeInTheDocument()
    await expect.element(compose).not.toBeInTheDocument()

    await button("Compose").click()
    await expect.element(field("Message")).toHaveValue("")
    await userEvent.fill(field("Message"), "Hello")
    await button("Send").click()
    await expect.element(compose).not.toBeInTheDocument()
  })

  it("p-dialog-5: scrolls between its title and its buttons, and closes on I agree", async () => {
    mounted = await mount(Terms)
    await button("Terms & Conditions").click()
    const last = page.getByText("Governing Law")
    await expect.element(last).not.toBeInViewport()
    await userEvent.keyboard("{End}")
    await expect.element(last).toBeInViewport()
    await expect.element(page.getByRole("heading", { name: "Terms & Conditions" })).toBeInViewport()
    await button("I agree").click()
    await expect.element(dialog("Terms & Conditions")).not.toBeInTheDocument()
  })
})
