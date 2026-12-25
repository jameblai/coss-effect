import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Basic } from "../../docs/src/particles/p-combobox-1.ts"
import { Particle as Countries } from "../../docs/src/particles/p-combobox-10.ts"
import { Particle as FruitForm } from "../../docs/src/particles/p-combobox-11.ts"
import { Particle as FruitsForm } from "../../docs/src/particles/p-combobox-12.ts"
import { Particle as StartAddon } from "../../docs/src/particles/p-combobox-13.ts"
import { Particle as ChipsAddon } from "../../docs/src/particles/p-combobox-14.ts"
import { Particle as LikeSelect } from "../../docs/src/particles/p-combobox-18.ts"
import { Particle as Small } from "../../docs/src/particles/p-combobox-3.ts"
import { Particle as Large } from "../../docs/src/particles/p-combobox-4.ts"
import { Particle as Labelled } from "../../docs/src/particles/p-combobox-5.ts"
import { Particle as AutoHighlight } from "../../docs/src/particles/p-combobox-6.ts"
import { Particle as Clearable } from "../../docs/src/particles/p-combobox-7.ts"
import { Particle as Groups } from "../../docs/src/particles/p-combobox-8.ts"
import { Particle as Chips } from "../../docs/src/particles/p-combobox-9.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const button = (name: string) => page.getByRole("button", { name })
const combobox = (name: string) => page.getByRole("combobox", { name })
const option = (name: string) => page.getByRole("option", { name })
const chips = () =>
  Array.from(document.querySelectorAll("[data-slot=combobox-chip]"), (chip) => chip.getAttribute("aria-label"))

describe("the examples of the combobox page", () => {
  it.each([
    ["p-combobox-1", Basic, "Select a item"],
    ["p-combobox-3", Small, "Select an item"],
    ["p-combobox-4", Large, "Select an item"],
    ["p-combobox-5", Labelled, "Fruits"],
    ["p-combobox-13", StartAddon, "Search items"]
  ])("%s: typing filters the options, and a click picks one", async (_name, Particle, name) => {
    mounted = await mount(Particle)
    await combobox(name).click()
    await expect.poll(() => page.getByRole("option").all().length).toBe(10)
    await userEvent.keyboard("gr")
    await expect.poll(() => page.getByRole("option").all().length).toBe(1)
    await option("Grape").click()
    await expect.element(combobox(name)).toHaveValue("Grape")
    await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()

    await combobox(name).click()
    await expect.element(option("Grape")).toHaveAttribute("aria-selected", "true")
  })

  it("p-combobox-6: Enter picks the first match", async () => {
    mounted = await mount(AutoHighlight)
    await combobox("Select an item").click()
    await userEvent.keyboard("pea")
    await expect.element(option("Peach")).toHaveAttribute("data-highlighted")
    await userEvent.keyboard("{Enter}")
    await expect.element(combobox("Select an item")).toHaveValue("Peach")
  })

  it("p-combobox-7: the clear button empties it", async () => {
    mounted = await mount(Clearable)
    await combobox("Select a item").click()
    await option("Mango").click()
    await expect.element(combobox("Select a item")).toHaveValue("Mango")
    await button("Clear").click()
    await expect.element(combobox("Select a item")).toHaveValue("")
    await expect.element(button("Clear")).not.toBeInTheDocument()
  })

  it("p-combobox-8: a group goes with its last match", async () => {
    mounted = await mount(Groups)
    await combobox("Search tags").click()
    await expect.poll(() => page.getByRole("group").all().length).toBeGreaterThanOrEqual(3)
    await expect.element(page.getByText("Priority", { exact: true })).toBeVisible()
    await userEvent.keyboard("urg")
    await expect.element(page.getByText("Status", { exact: true })).not.toBeInTheDocument()
    await option("Urgent").click()
    await expect.element(combobox("Search tags")).toHaveValue("Urgent")
  })

  it.each([
    ["p-combobox-9", Chips, ["Apple", "Strawberry"]],
    ["p-combobox-14", ChipsAddon, ["Apple", "Grape"]]
  ])("%s: a pick adds a chip, and its button removes it", async (_name, Particle, picked) => {
    mounted = await mount(Particle)
    expect(chips()).toEqual(picked)
    await combobox("Select a item").click()
    await option("Kiwi").click()
    await expect.poll(chips).toEqual([...picked, "Kiwi"])
    await userEvent.keyboard("{Escape}")
    await button("Remove").first().click()
    await expect.poll(chips).toEqual([picked[1], "Kiwi"])
  })

  it("p-combobox-10: finds a country from the button, and Select country takes it back", async () => {
    mounted = await mount(Countries)
    await expect.element(combobox("Country")).toHaveTextContent("Select country")
    await combobox("Country").click()
    await expect.element(combobox("Search countries")).toHaveFocus()
    await userEvent.keyboard("united k")
    await option("United Kingdom").click()
    await expect.element(combobox("Country")).toHaveTextContent("United Kingdom")

    await combobox("Country").click()
    await option("Select country").click()
    await expect.element(combobox("Country")).toHaveTextContent("Select country")
  })

  it("p-combobox-18: finds a fruit from the button", async () => {
    mounted = await mount(LikeSelect)
    await expect.element(combobox("Fruit")).toHaveTextContent("Select a fruit")
    await combobox("Fruit").click()
    await expect.element(combobox("Search fruits")).toHaveFocus()
    await userEvent.keyboard("ki")
    await option("Kiwi").click()
    await expect.element(combobox("Fruit")).toHaveTextContent("Kiwi")
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  })

  it("p-combobox-11: asks for a fruit, then submits it", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(FruitForm)
    await button("Submit").click()
    await expect.element(page.getByRole("alert")).toHaveTextContent("Please select a item.")
    await expect.element(combobox("Favorite item")).toHaveFocus()
    await combobox("Favorite item").click()
    await option("Peach").click()
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument()
    await button("Submit").click()
    await expect.poll(() => alert.mock.calls).toEqual([["Favorite item: peach"]])
    await expect.element(button("Submit")).toBeEnabled()
  })

  it("p-combobox-12: asks for a fruit, then submits them all", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(FruitsForm)
    await button("Submit").click()
    await expect.element(page.getByRole("alert")).toHaveTextContent("Please select at least one item.")
    await combobox("Favorite items").click()
    await option("Peach").click()
    await option("Kiwi").click()
    await userEvent.keyboard("{Escape}")
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument()
    await button("Submit").click()
    await expect.poll(() => alert.mock.calls).toEqual([["Favorite items: peach, kiwi"]])
    await expect.element(button("Submit")).toBeEnabled()
  })
})
