import { afterEach, describe, expect, it } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { leave, visit } from "./visit.ts"

const sources = import.meta.glob<string>("../../docs/src/particles/p-kbd-1.ts", {
  eager: true,
  import: "default",
  query: "?raw"
})

const heading = () => document.querySelector("h1")?.textContent
const find = <E extends HTMLElement>(selector: string) => document.querySelector<E>(selector)!
const tab = (name: string) => page.getByRole("tab", { exact: true, name }).first()

// A page may write to the clipboard after a click. The headless browser asks for a permission, and nobody answers.
const allowClipboard = async () => {
  const { targetInfo } = await cdp().send("Target.getTargetInfo")
  await cdp().send("Browser.grantPermissions", {
    browserContextId: targetInfo.browserContextId!,
    origin: location.origin,
    permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"]
  })
}

/** What a paste gives, which is what the reader's clipboard holds. */
const pasted = async (): Promise<string> => {
  const area = document.createElement("textarea")
  document.body.append(area)
  area.focus()
  await userEvent.paste()
  const text = area.value
  area.remove()
  return text
}

afterEach(async () => {
  await leave()
  await page.viewport(1280, 800)
})

describe("the search", () => {
  it("opens on its shortcut, finds a page and goes to it", async () => {
    await visit("/docs")
    await userEvent.keyboard("{ControlOrMeta>}k{/ControlOrMeta}")
    await expect.poll(() => document.activeElement?.getAttribute("placeholder")).toBe("Search documentation…")
    await userEvent.keyboard("kbd")
    await expect.poll(() =>
      Array.from(document.querySelectorAll("[data-slot=command-item]"))
        .filter((item) => item.checkVisibility()).map((item) => item.textContent)
    ).toEqual(["Kbd"])
    await userEvent.keyboard("{Enter}")
    await expect.poll(heading).toBe("Kbd")
    expect(location.pathname).toBe("/docs/components/kbd")
    await expect.poll(() => document.querySelector("[data-slot=command-dialog-popup]")).toBeNull()
  })

  it("starts each opening from its first page, and its button says it is open", async () => {
    const highlighted = () => document.querySelector("[data-slot=command-item][data-highlighted]")?.textContent
    await visit("/docs")
    const trigger = find("header [data-slot=command-dialog-trigger]")
    await userEvent.click(trigger)
    await expect.poll(highlighted).toBe("Docs")
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await expect.poll(highlighted).not.toBe("Docs")
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    await userEvent.keyboard("{Escape}")
    await expect.poll(() => document.querySelector("[data-slot=command-dialog-popup]")).toBeNull()
    await userEvent.click(trigger)
    await expect.poll(highlighted).toBe("Docs")
  })

  it("opens from its button, and goes to the page that is clicked", async () => {
    await visit("/docs")
    await userEvent.click(find("header [data-slot=command-dialog-trigger]"))
    await userEvent.click(page.getByRole("option", { name: "Styling" }))
    await expect.poll(heading).toBe("Styling")
    expect(location.pathname).toBe("/docs/styling")
  })
})

describe("the theme switcher", () => {
  it("switches the theme and remembers it", async () => {
    await visit("/docs")
    const root = document.documentElement
    const light = getComputedStyle(document.body).backgroundColor
    await userEvent.click(find("[title='Toggle theme']"))
    await expect.poll(() => root.classList.contains("dark")).toBe(true)
    expect(getComputedStyle(document.body).backgroundColor).not.toBe(light)
    expect(localStorage.getItem("theme")).toBe("dark")
    await userEvent.click(find("[title='Toggle theme']"))
    await expect.poll(() => root.classList.contains("dark")).toBe(false)
    expect(localStorage.getItem("theme")).toBe("light")
  })
})

describe("the table of contents", () => {
  const active = () => document.querySelector("a[data-depth][data-active=true]")?.textContent

  it("follows the scroll", async () => {
    await visit("/docs/styling")
    expect(active()).toBe("Overview")
    find("#font-variables").scrollIntoView()
    await expect.poll(active).toBe("Font Variables")
    find("#changing-the-theme").scrollIntoView()
    await expect.poll(active).toBe("Changing the Theme")
  })

  it("goes to the heading that is clicked", async () => {
    await visit("/docs/styling")
    await userEvent.click(page.getByRole("link", { name: "Dark theme" }).last())
    await expect.poll(() => location.hash).toBe("#dark-theme")
    await expect.poll(() => find("#dark-theme").getBoundingClientRect().top).toBeLessThan(200)
    await expect.poll(active).toBe("Dark theme")
  })
})

describe("the mobile navigation", () => {
  it("opens, goes to a page and closes", async () => {
    await page.viewport(390, 800)
    await visit("/docs")
    await userEvent.click(page.getByRole("button", { name: "Toggle Menu" }))
    await userEvent.click(page.getByRole("dialog").getByRole("link", { name: "Kbd" }))
    await expect.poll(heading).toBe("Kbd")
    await expect.poll(() => document.querySelector("[data-slot=drawer-popup]")).toBeNull()
  })
})

describe("the code", () => {
  it("is copied by the button of its block", async () => {
    await allowClipboard()
    await visit("/docs/components/kbd")
    await tab("Code").click()
    const block = find("[data-slot=code] figure")
    await userEvent.click(block.querySelector("[data-slot=copy-button]")!)
    await expect.poll(() => block.querySelector("[data-slot=tooltip-popup]")?.textContent).toBe("Copied")
    expect(await pasted()).toBe(sources["../../docs/src/particles/p-kbd-1.ts"]!.trimEnd())
  })

  it("is copied with the whole page as Markdown", async () => {
    await allowClipboard()
    await visit("/docs/components/kbd")
    await page.getByRole("button", { name: "Copy Markdown" }).click()
    const copied = await pasted()
    expect(copied).toMatch(/^# Kbd\n\nA component for displaying keyboard keys and shortcuts\.\n/)
    expect(copied).toContain("export const Particle")
    expect(copied).toContain("export const KbdGroup")
    expect(copied).not.toMatch(/^:/m)
  })

  it("of a component is short until it is expanded", async () => {
    await visit("/docs/components/kbd")
    await tab("Manual").click()
    const panel = find("[data-slot=collapsible-panel]")
    expect(panel.getBoundingClientRect().height).toBeLessThanOrEqual(256)
    await page.getByRole("button", { name: "Expand" }).first().click()
    await expect.poll(() => panel.scrollHeight - panel.getBoundingClientRect().height).toBeLessThan(1)
    expect(page.getByRole("button", { name: "Collapse" }).elements().length).toBe(1)
  })

  it("of a command is written for the package manager that is picked, on every page", async () => {
    await visit("/docs/get-started")
    const command = () => find("[data-slot=tabs-content]:not([hidden]) code[data-language=bash]").textContent
    expect(command()).toMatch(/^pnpm add -D /)
    await tab("bun").click()
    await expect.poll(command).toMatch(/^bun add -D /)
    await userEvent.click(find("[data-slot=sidebar] a[href='/docs/components/kbd']"))
    await expect.poll(heading).toBe("Kbd")
    await tab("Manual").click()
    await expect.poll(command).toBe("bun add effect tailwind-merge")
    await userEvent.click(find("[data-slot=sidebar] a[href='/docs/get-started']"))
    await expect.poll(heading).toBe("Get Started")
    await expect.poll(command).toMatch(/^bun add -D /)
  })
})

describe("an example", () => {
  it("keeps its state under its code", async () => {
    await visit("/docs/components/kbd")
    await userEvent.fill(page.getByRole("searchbox"), "keys")
    const previews = page.getByRole("tab", { exact: true, name: "Code" })
    await previews.last().click()
    await expect.poll(() => find("input[type=search]").checkVisibility({ visibilityProperty: true })).toBe(false)
    await page.getByRole("tab", { exact: true, name: "Preview" }).last().click()
    expect(find<HTMLInputElement>("input[type=search]").value).toBe("keys")
  })
})
