import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Country } from "../../docs/src/particles/p-field-11.ts"
import { Particle as Terms } from "../../docs/src/particles/p-field-12.ts"
import { Particle as Frameworks } from "../../docs/src/particles/p-field-13.ts"
import { Particle as Plan } from "../../docs/src/particles/p-field-14.ts"
import { Particle as Notifications } from "../../docs/src/particles/p-field-15.ts"
import { Particle as Level } from "../../docs/src/particles/p-field-16.ts"
import { Particle as Quantity } from "../../docs/src/particles/p-field-17.ts"
import { Particle as Profile } from "../../docs/src/particles/p-field-18.ts"
import { Particle as Password } from "../../docs/src/particles/p-field-2.ts"
import { Particle as WithError } from "../../docs/src/particles/p-field-4.ts"
import { Particle as WithValidity } from "../../docs/src/particles/p-field-5.ts"
import { Particle as Subscribe } from "../../docs/src/particles/p-field-6.ts"
import { Particle as Suggestions } from "../../docs/src/particles/p-field-7.ts"
import { Particle as Fruit } from "../../docs/src/particles/p-field-8.ts"
import { Particle as Fruits } from "../../docs/src/particles/p-field-9.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const alert = page.getByRole("alert")
const button = (name: string) => page.getByRole("button", { name })
const checkbox = (name: string) => page.getByRole("checkbox", { name })
const combobox = (name: string) => page.getByRole("combobox", { name })
const field = (name: string) => page.getByRole("textbox", { name })
const option = (name: string) => page.getByRole("option", { name })
const radio = (name: string) => page.getByRole("radio", { name })
const text = (name: string) => page.getByText(name, { exact: true })

describe("the examples of the field page", () => {
  it("p-field-2: Enter asks for the password while there is none", async () => {
    mounted = await mount(Password)
    const password = page.getByLabelText("Password *")
    await userEvent.fill(password, "secret")
    await userEvent.keyboard("{Enter}")
    await userEvent.clear(password)
    await userEvent.tab()
    await expect.element(password).not.toHaveFocus()
    await expect.element(alert).not.toBeInTheDocument()
    await password.click()
    await userEvent.keyboard("{Enter}")
    await expect.element(alert).toHaveTextContent("Please fill out this field.")
    await expect.element(password).toHaveAccessibleDescription("Please fill out this field.")
    await userEvent.fill(password, "s")
    await expect.element(alert).not.toBeInTheDocument()
  })

  it.each([["p-field-4", WithError, "Email"], ["p-field-6", Subscribe, "Subscribe"]])(
    "%s: Enter shows the error, which leaves once the address is right",
    async (_name, Particle, name) => {
      mounted = await mount(Particle)
      await field(name).click()
      await userEvent.keyboard("ada")
      await expect.element(field(name)).toHaveValue("ada")
      await expect.element(alert).not.toBeInTheDocument()
      await userEvent.keyboard("{Enter}")
      await expect.element(alert).toHaveTextContent("Please enter a valid email address.")
      await expect.element(field(name)).toHaveFocus()
      await userEvent.keyboard("@coss.com")
      await expect.element(alert).not.toBeInTheDocument()
    }
  )

  it("p-field-4: leaving the input shows no error, and neither does Enter without an address", async () => {
    mounted = await mount(WithError)
    await field("Email").click()
    await userEvent.keyboard("ada")
    await userEvent.tab()
    await expect.element(field("Email")).not.toHaveFocus()
    await expect.element(alert).not.toBeInTheDocument()
    await userEvent.clear(field("Email"))
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    await expect.element(alert).not.toBeInTheDocument()
  })

  it("p-field-5: prints the state of the value, and its error once Enter is pressed", async () => {
    mounted = await mount(WithValidity)
    const state = () => JSON.parse(document.querySelector("pre")!.textContent)
    expect(state()).toEqual({ _tag: "NotValidated", value: "", empty: true, required: true })
    await field("Email").click()
    await userEvent.keyboard("ada{Enter}")
    await expect.element(alert).toHaveTextContent("Please enter a valid email address.")
    expect(state()).toMatchObject({ _tag: "Invalid", value: "ada", errors: ["Please enter a valid email address."] })
    await userEvent.clear(field("Email"))
    await expect.element(alert).toHaveTextContent("Please enter your email.")
    await userEvent.fill(field("Email"), "ada@coss.com")
    await expect.poll(state).toMatchObject({ _tag: "Valid", value: "ada@coss.com" })
  })

  it.each([["p-field-7", Suggestions, "Pineapple"], ["p-field-8", Fruit, "Pineapple"]])(
    "%s: the label names the input, which takes the picked item",
    async (_name, Particle, name) => {
      mounted = await mount(Particle)
      await expect.element(combobox("Fruits")).toHaveAccessibleDescription("Select a item.")
      await text("Fruits").click()
      await expect.element(combobox("Fruits")).toHaveFocus()
      await userEvent.keyboard("pine")
      await option(name).click()
      await expect.element(combobox("Fruits")).toHaveValue(name)
      await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
    }
  )

  it("p-field-9: adds a chip for each picked item, and removes one", async () => {
    mounted = await mount(Fruits)
    const chips = () => Array.from(document.querySelectorAll("[data-slot=combobox-chip]"), (chip) => chip.textContent)
    expect(chips()).toEqual(["Apple", "Strawberry"])
    await combobox("Fruits").click()
    await option("Banana").click()
    await expect.poll(chips).toEqual(["Apple", "Strawberry", "Banana"])
    await option("Apple").click()
    await expect.poll(chips).toEqual(["Strawberry", "Banana"])
  })

  it("p-field-11: picks a country, and none again", async () => {
    mounted = await mount(Country)
    const country = combobox("Country")
    await expect.element(country).toHaveTextContent("Select a country")
    await expect.element(country).toHaveAccessibleDescription("This is an optional field")
    await country.click()
    await option("Canada").click()
    await expect.element(country).toHaveTextContent("Canada")
    await country.click()
    await option("Select a country").click()
    await expect.element(country).toHaveTextContent("Select a country")
  })

  it.each(
    [
      ["p-field-12", Terms, "checkbox", "Accept terms and conditions"],
      ["p-field-15", Notifications, "switch", "Email notifications"]
    ] as const
  )("%s: a press on the label toggles it", async (_name, Particle, role, name) => {
    mounted = await mount(Particle)
    const control = page.getByRole(role, { name })
    await expect.element(control).not.toBeChecked()
    await text(name).click()
    await expect.element(control).toBeChecked()
    await control.click()
    await expect.element(control).not.toBeChecked()
  })

  it("p-field-13: the legend names the group, and a label ticks its own checkbox", async () => {
    mounted = await mount(Frameworks)
    await expect.element(page.getByRole("group", { name: "Frameworks" })).toBeVisible()
    await text("Svelte").click()
    await expect.element(checkbox("Svelte")).toBeChecked()
    await expect.element(checkbox("React")).toBeChecked()
    await expect.element(checkbox("Vue")).not.toBeChecked()
  })

  it("p-field-14: the legend names the group, and a label picks its own radio", async () => {
    mounted = await mount(Plan)
    await expect.element(page.getByRole("radiogroup", { name: "Choose Plan" })).toBeVisible()
    await text("Pro").click()
    await expect.element(radio("Pro")).toBeChecked()
    await expect.element(radio("Free")).not.toBeChecked()
    await expect.element(radio("Pro")).toHaveAccessibleDescription("Select the plan that fits your needs.")
  })

  it("p-field-16: the label names the thumb, which the arrow keys move", async () => {
    mounted = await mount(Level)
    const slider = page.getByRole("slider", { name: "Country" })
    await expect.element(slider).toHaveValue("50")
    await text("Country").click()
    await userEvent.keyboard("{ArrowRight}")
    await expect.element(slider).toHaveValue("51")
  })

  it("p-field-17: its buttons step the quantity, from 1", async () => {
    mounted = await mount(Quantity)
    await expect.element(field("Quantity")).toHaveValue("1")
    await expect.element(button("Decrease")).toBeDisabled()
    await button("Increase").click()
    await expect.element(field("Quantity")).toHaveValue("2")
    await userEvent.fill(field("Quantity"), "250")
    await userEvent.tab()
    await expect.element(field("Quantity")).toHaveValue("100")
  })

  it("p-field-18: asks for a name and an email, then submits the four values", async () => {
    const shown = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(Profile)
    const errors = () => alert.elements().map((error) => error.textContent)
    await button("Submit").click()
    await expect.poll(errors).toEqual(["Please enter a valid name.", "Please enter a valid email."])
    await expect.element(field("Full Name *")).toHaveFocus()
    await userEvent.keyboard("Ada Lovelace")
    await userEvent.fill(field("Email *"), "ada@coss.com")
    await expect.poll(errors).toEqual([])
    await combobox("Role").click()
    await option("Product Manager").click()
    await text("Subscribe to newsletter").click()
    await expect.element(checkbox("Subscribe to newsletter")).toBeChecked()
    await button("Submit").click()
    await expect.poll(() => document.querySelector<HTMLButtonElement>("[type=submit]")!.disabled).toBe(true)
    await expect.poll(() => shown.mock.calls)
      .toEqual([["Full name: Ada Lovelace\nEmail: ada@coss.com\nRole: manager\nNewsletter: true"]])
    await expect.element(button("Submit")).toBeEnabled()
  })
})
