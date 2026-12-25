import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Contact } from "../../docs/src/particles/p-form-1.ts"
import { Particle as Person } from "../../docs/src/particles/p-form-2.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const errors = () => page.getByRole("alert").elements().map((error) => error.textContent)
const field = (name: string) => page.getByRole("textbox", { name })
const submit = page.getByRole("button", { name: "Submit" })
const spyOnAlert = () => vi.spyOn(window, "alert").mockImplementation(() => undefined)

describe("the examples of the form page", () => {
  it("p-form-1: asks for a valid email, then submits it and waits", async () => {
    const alert = spyOnAlert()
    mounted = await mount(Contact)
    await submit.click()
    await expect.poll(errors).toEqual(["Please enter a valid email."])
    await expect.element(field("Email")).toHaveFocus()
    await userEvent.keyboard("ada")
    await submit.click()
    await expect.element(field("Email")).toHaveFocus()
    expect(errors()).toEqual(["Please enter a valid email."])

    await userEvent.fill(field("Email"), "ada@coss.com")
    await expect.poll(errors).toEqual([])
    await userEvent.keyboard("{Enter}")
    await expect.element(page.getByRole("button")).toBeDisabled()
    await expect.poll(() => alert.mock.calls).toEqual([["Email: ada@coss.com"]])
    await expect.element(submit).toBeEnabled()
  })

  it("p-form-2: each rule has its own error, and a person who passes is submitted", async () => {
    const alert = spyOnAlert()
    mounted = await mount(Person)
    await submit.click()
    await expect.poll(errors).toEqual(["Please enter a name.", "Please enter a number."])
    await expect.element(field("Name")).toHaveFocus()
    await userEvent.fill(field("Name"), "Ada")
    await userEvent.fill(field("Age"), "ten")
    await expect.poll(errors).toEqual(["Please enter a number."])
    await userEvent.fill(field("Age"), "-1")
    await expect.poll(errors).toEqual(["Number must be positive."])
    await userEvent.fill(field("Age"), "36")
    await expect.poll(errors).toEqual([])
    await submit.click()
    await expect.element(page.getByRole("button")).toBeDisabled()
    await expect.poll(() => alert.mock.calls).toEqual([["Name: Ada\nAge: 36"]])
    await expect.element(submit).toBeEnabled()
  })
})
