import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Basic } from "../../docs/src/particles/p-autocomplete-1.ts"
import { Particle as Groups } from "../../docs/src/particles/p-autocomplete-10.ts"
import { Particle as Limited } from "../../docs/src/particles/p-autocomplete-11.ts"
import { Particle as Movies } from "../../docs/src/particles/p-autocomplete-12.ts"
import { Particle as FruitForm } from "../../docs/src/particles/p-autocomplete-13.ts"
import { Particle as StartAddon } from "../../docs/src/particles/p-autocomplete-14.ts"
import { Particle as Small } from "../../docs/src/particles/p-autocomplete-3.ts"
import { Particle as Large } from "../../docs/src/particles/p-autocomplete-4.ts"
import { Particle as Labelled } from "../../docs/src/particles/p-autocomplete-5.ts"
import { Particle as Inline } from "../../docs/src/particles/p-autocomplete-6.ts"
import { Particle as AutoHighlight } from "../../docs/src/particles/p-autocomplete-7.ts"
import { Particle as Clearable } from "../../docs/src/particles/p-autocomplete-8.ts"
import { Particle as Buttons } from "../../docs/src/particles/p-autocomplete-9.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const button = (name: string) => page.getByRole("button", { name })
const input = (name: string) => page.getByRole("combobox", { name })
const option = (name: string) => page.getByRole("option", { name })
const options = () => page.getByRole("option").elements().map((element) => element.textContent)

describe("the examples of the autocomplete page", () => {
  it.each([
    ["p-autocomplete-1", Basic, "Search items"],
    ["p-autocomplete-3", Small, "Search items"],
    ["p-autocomplete-4", Large, "Search items"],
    ["p-autocomplete-5", Labelled, "Fruits"],
    ["p-autocomplete-14", StartAddon, "Search items"]
  ])("%s: suggests what matches the text, and a click completes it", async (_name, Particle, name) => {
    mounted = await mount(Particle)
    await input(name).click()
    await userEvent.keyboard("an")
    await expect.poll(options).toEqual(["Banana", "Orange", "Mango"])
    await option("Mango").click()
    await expect.element(input(name)).toHaveValue("Mango")
    await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
  })

  it("p-autocomplete-6: the arrow keys show the suggestion in the input", async () => {
    mounted = await mount(Inline)
    await input("Search items").click()
    await userEvent.keyboard("pea{ArrowDown}")
    await expect.element(input("Search items")).toHaveValue("Peach")
    await userEvent.keyboard("{ArrowDown}")
    await expect.element(input("Search items")).toHaveValue("Pear")
    expect(options()).toEqual(["Peach", "Pear"])
  })

  it("p-autocomplete-7: Enter picks the first match", async () => {
    mounted = await mount(AutoHighlight)
    await input("Search items").click()
    await userEvent.keyboard("ki")
    await expect.element(option("Kiwi")).toHaveAttribute("data-highlighted")
    await userEvent.keyboard("{Enter}")
    await expect.element(input("Search items")).toHaveValue("Kiwi")
  })

  it("p-autocomplete-8: the clear button empties it", async () => {
    mounted = await mount(Clearable)
    await expect.element(button("Clear")).not.toBeInTheDocument()
    await input("Search items").click()
    await userEvent.keyboard("ki")
    await button("Clear").click()
    await expect.element(input("Search items")).toHaveValue("")
  })

  it("p-autocomplete-9: one button shows every suggestion, and gives way to the other", async () => {
    mounted = await mount(Buttons)
    await button("Open popup").click()
    await expect.poll(() => options().length).toBe(10)
    await option("Pear").click()
    await expect.element(input("Search items")).toHaveValue("Pear")
    await expect.element(button("Open popup")).not.toBeInTheDocument()
    await button("Clear").click()
    await expect.element(button("Open popup")).toBeVisible()
  })

  it("p-autocomplete-10: a group goes with its last match", async () => {
    mounted = await mount(Groups)
    await input("Search tags").click()
    await userEvent.keyboard("hi")
    await expect.poll(options).toEqual(["High", "Architecture"])
    await expect.element(page.getByText("Priority", { exact: true })).toBeVisible()
    await expect.element(page.getByText("Status", { exact: true })).not.toBeInTheDocument()
  })

  it("p-autocomplete-11: says how many suggestions it leaves out", async () => {
    mounted = await mount(Limited)
    await input("Search tags").click()
    await userEvent.keyboard("a")
    await expect.poll(() => options().length).toBe(7)
    await expect.element(page.getByText("+1 more (keep typing to narrow down)")).toBeVisible()
    await userEvent.keyboard("va")
    await expect.poll(options).toEqual(["JavaScript", "Java"])
    await expect.element(page.getByText(/more/)).not.toBeInTheDocument()
  })

  it("p-autocomplete-12: searches as the user types, and says what came of it", async () => {
    mounted = await mount(Movies)
    const movies = input("Search movies")
    await movies.click()
    await userEvent.keyboard("god")
    await expect.element(page.getByText("Searching...")).toBeVisible()
    await expect.element(page.getByText("2 results found")).toBeVisible()
    expect(options()).toEqual(["The Godfather1972", "The Godfather Part II1974"])

    // Emptied, it shows nothing.
    await userEvent.clear(movies)
    await expect.element(page.getByText("2 results found")).not.toBeInTheDocument()

    await userEvent.fill(movies, "will_error")
    await expect.element(page.getByText("Failed to fetch movies. Please try again.")).toBeVisible()
    await userEvent.fill(movies, "Alien")
    await expect.element(page.getByText("Movie or year \"Alien\" does not exist in the Top 100 IMDb movies"))
      .toBeVisible()
    await userEvent.fill(movies, "1957")
    await page.getByRole("option", { name: /12 Angry Men/ }).click()
    await expect.element(movies).toHaveValue("12 Angry Men")
    await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
  })

  it("p-autocomplete-13: asks for a text, then submits it", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(FruitForm)
    await button("Submit").click()
    await expect.element(page.getByRole("alert")).toHaveTextContent("Please select a item.")
    await expect.element(input("Favorite item")).toHaveFocus()
    await userEvent.keyboard("pea")
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument()
    await option("Peach").click()
    await button("Submit").click()
    await expect.poll(() => alert.mock.calls).toEqual([["Favorite item: peach"]])
    await expect.element(button("Submit")).toBeEnabled()
    // Any other text is submitted as it is.
    await input("Favorite item").fill("Plum")
    await userEvent.keyboard("{Escape}")
    await button("Submit").click()
    await expect.poll(() => alert.mock.calls.at(-1)).toEqual(["Favorite item: Plum"])
  })
})
