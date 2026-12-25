import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Mentions } from "../../docs/src/particles/p-composer-1.ts"
import { Particle as Emoji } from "../../docs/src/particles/p-composer-12.ts"
import { Particle as PeopleAndTags } from "../../docs/src/particles/p-composer-13.ts"
import { Particle as Async } from "../../docs/src/particles/p-composer-2.ts"
import { Particle as InDrawer } from "../../docs/src/particles/p-composer-3.ts"
import { Particle as Plain } from "../../docs/src/particles/p-composer-4.ts"
import { Particle as Filtered } from "../../docs/src/particles/p-composer-5.ts"
import { Particle as Tokens } from "../../docs/src/particles/p-composer-6.ts"
import { Particle as Adaptive } from "../../docs/src/particles/p-composer-7.ts"
import { Particle as AdaptiveTextarea } from "../../docs/src/particles/p-composer-8.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const input = (name = "Message") => page.getByRole("textbox", { name })
const send = page.getByRole("button", { name: "Send message" })
const option = (name: string | RegExp) => page.getByRole("option", { name })
const options = () => Array.from(document.querySelectorAll("[role=option]"), (node) => node.textContent)
const tokens = () => Array.from(document.querySelectorAll("[data-slot=composer-token]"), (node) => node.textContent)
const highlighted = () => document.querySelector("[role=option][data-highlighted]")?.textContent
const layout = () => document.querySelector("[data-slot=composer]")!.hasAttribute("data-multiline")

/** What the input shows: a token also holds its text out of sight. */
const draft = () => document.querySelector<HTMLElement>("[data-slot=composer-input]")!.innerText.trim()

/** Focuses the input and types. */
const type = async (keys: string, name?: string) => {
  await input(name).click()
  await userEvent.keyboard(keys)
}

describe("the examples of the composer page", () => {
  it("p-composer-4: sends the message with Enter and empties the box", async () => {
    mounted = await mount(Plain)
    await expect.element(send).toBeDisabled()
    await page.getByRole("button", { name: "Attach a file" }).click()
    await expect.element(page.getByText("Attach a file")).toBeVisible()
    await type("Hello{Shift>}{Enter}{/Shift}there{Enter}", "Plain message")
    await expect.element(page.getByText("Sent: Hello there")).toBeVisible()
    await expect.element(input("Plain message")).toHaveValue("")
  })

  it.each([["p-composer-7", Adaptive, "Message"], ["p-composer-8", AdaptiveTextarea, "Plain message"]] as const)(
    "%s: moves the controls below a second line, and back",
    async (_, Particle, name) => {
      mounted = await mount(Particle)
      await type("Hello", name)
      expect(layout()).toBe(false)
      await userEvent.keyboard("{Shift>}{Enter}{/Shift}there")
      await expect.poll(layout).toBe(true)
      await send.click()
      await expect.element(page.getByText("Sent: Hello there")).toBeVisible()
      await expect.poll(layout).toBe(false)
    }
  )

  it("p-composer-1: suggests people after @ and actions after /", async () => {
    mounted = await mount(Mentions)
    await type("@sam r")
    await expect.poll(options).toEqual(["Sam Rivera"])
    await userEvent.keyboard("{Enter}/")
    await expect.poll(options).toEqual(["Summarize", "Rewrite"])
    await option("Rewrite").click()
    await expect.poll(tokens).toEqual(["@Sam Rivera", "/Rewrite"])
    await userEvent.keyboard("{Enter}")
    await expect.element(page.getByText("Sent: @Sam Rivera /Rewrite")).toBeVisible()
  })

  it("p-composer-6: draws a pick as a chip with the icon of its kind", async () => {
    mounted = await mount(Tokens)
    await type("@design{Enter}@sam{Enter}")
    await expect.poll(() => tokens().map((text) => text?.trim())).toEqual(["Design team", "Sam Rivera"])
    const icons = Array.from(document.querySelectorAll("[data-slot=composer-token] svg"), (icon) => icon.innerHTML)
    expect(new Set(icons).size).toBe(2)
    await send.click()
    await expect.element(page.getByText("Sent: @Design team @Sam Rivera")).toBeVisible()
  })

  it("p-composer-5: finds only names that start with the text, whatever their accents", async () => {
    mounted = await mount(Filtered)
    await type("@al", "Team message")
    await expect.poll(options).toEqual(["Álex MorganDesign"])
    await userEvent.keyboard("{Backspace}{Backspace}mor")
    await expect.poll(options).toEqual(["Morgan DavisOperations"])
  })

  it("p-composer-12: puts the emoji where its name was typed", async () => {
    mounted = await mount(Emoji)
    await type("10:30 :t")
    expect(options()).toEqual([])
    await userEvent.keyboard("h")
    await expect.poll(options).toEqual([
      "👍:thumbsup:",
      "👎:thumbsdown:",
      "🤔:thinking:",
      "😔:pensive:",
      "👆:point_up_2:",
      "🙏:pray:",
      "🧠:brain:",
      "🫶:heart_hands:"
    ])
    await userEvent.keyboard("{Enter}")
    await expect.poll(draft).toBe("10:30 👍")
    await userEvent.keyboard("{Enter}")
    await expect.element(page.getByText("Sent: 10:30 👍")).toBeVisible()
  })

  it("p-composer-2: says it is searching, then lists what it found", async () => {
    mounted = await mount(Async)
    await type("@design")
    await expect.element(page.getByText("Searching...")).toBeVisible()
    await expect.poll(options).toEqual(["Alex MorganDesign"])
    await expect.element(page.getByText("Searching...")).not.toBeInTheDocument()
    await userEvent.keyboard("{Enter}@zz")
    await expect.poll(tokens).toEqual(["@Alex Morgan"])
    await expect.element(page.getByText("Searching...")).toBeVisible()
    await expect.element(page.getByText("Searching...")).not.toBeInTheDocument()
    expect(options()).toEqual([])
    // The same search again is a new one, which shows no earlier answer.
    await userEvent.keyboard("{Backspace}{Backspace}{Backspace}@design")
    await expect.poll(options).toEqual(["Alex MorganDesign"])
    await userEvent.keyboard("{Escape}{Backspace}n")
    await expect.element(page.getByText("Searching...")).toBeVisible()
    expect(options()).toEqual([])
    await expect.poll(options).toEqual(["Alex MorganDesign"])
  })

  it("p-composer-13: Shift mentions several on one search, and Escape removes the search", async () => {
    mounted = await mount(PeopleAndTags)
    await type("Hi @sar")
    await expect.poll(options).toEqual(["SLSarah Limsarah.lim@example.comClientsNewsletter"])
    await userEvent.keyboard("{Backspace}{Backspace}{Backspace}de")
    await expect.poll(highlighted).toContain("Alex MorganDesign")
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}")
    await expect.poll(draft).toBe("Hi @Alex Morgan @de")
    await expect.poll(highlighted).toContain("Alex MorganDesign")
    await option(/^Yusuf Demir/).click({ modifiers: ["Shift"] })
    await expect.poll(draft).toBe("Hi @Alex Morgan @Yusuf Demir @de")
    await expect.element(option(/^Alex Morgan/)).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect.poll(draft).toBe("Hi @Alex Morgan @Yusuf Demir")
    await expect.element(page.getByRole("option")).not.toBeInTheDocument()

    // Two letters of a tag's name put it first.
    await userEvent.keyboard("@cl")
    await expect.poll(highlighted).toBe("Clients5 people")
    await userEvent.keyboard("{Enter}")
    await expect.poll(tokens).toEqual(["@Alex Morgan", "@Yusuf Demir", "Clients"])
    // A search that was typed is left where it is.
    await userEvent.keyboard("@sam{Escape}")
    await expect.element(page.getByRole("option")).not.toBeInTheDocument()
    await expect.poll(draft).toBe("Hi @Alex Morgan @Yusuf Demir Clients @sam")
  })

  it("p-composer-3: mentions someone in the drawer, whose Escape closes the list first", async () => {
    mounted = await mount(InDrawer)
    await page.getByRole("button", { name: "Open composer drawer" }).click()
    await type("@sa")
    await expect.poll(options).toEqual(["Sam Rivera"])
    await userEvent.keyboard("{Escape}")
    await expect.element(page.getByRole("option")).not.toBeInTheDocument()
    await expect.element(page.getByRole("dialog", { name: "Chat" })).toBeVisible()
    await userEvent.keyboard("m{Enter}")
    await expect.poll(tokens).toEqual(["@Sam Rivera"])
    await userEvent.keyboard("{Enter}")
    await expect.poll(tokens).toEqual([])
    await userEvent.keyboard("{Escape}")
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  })
})
