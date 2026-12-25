import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Basic } from "../../docs/src/particles/p-select-1.ts"
import { Particle as Objects } from "../../docs/src/particles/p-select-10.ts"
import { Particle as FrameworkForm } from "../../docs/src/particles/p-select-11.ts"
import { Particle as Small } from "../../docs/src/particles/p-select-2.ts"
import { Particle as Labelled } from "../../docs/src/particles/p-select-23.ts"
import { Particle as Large } from "../../docs/src/particles/p-select-3.ts"
import { Particle as Beside } from "../../docs/src/particles/p-select-5.ts"
import { Particle as Groups } from "../../docs/src/particles/p-select-6.ts"
import { Particle as Languages } from "../../docs/src/particles/p-select-7.ts"
import { Particle as WithIcon } from "../../docs/src/particles/p-select-8.ts"
import { Particle as Categories } from "../../docs/src/particles/p-select-9.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const select = (name: string) => page.getByRole("combobox", { name })
const option = (name: string) => page.getByRole("option", { name })
const submit = page.getByRole("button", { name: "Submit" })
const bottomOf = (name: string) => select(name).element().getBoundingClientRect().bottom
const listTop = () => page.getByRole("listbox").element().getBoundingClientRect().top

describe("the examples of the select page", () => {
  it.each([
    ["p-select-1", Basic, "Select framework", "Next.js", "Astro"],
    ["p-select-2", Small, "Select framework", "Select framework", "Vite"],
    ["p-select-3", Large, "Select framework", "Select framework", "Vite"],
    ["p-select-23", Labelled, "Fruits", "Apple", "Orange"]
  ])("%s: a click picks an option, which the trigger shows", async (_name, Particle, name, before, after) => {
    mounted = await mount(Particle)
    await expect.element(select(name)).toHaveTextContent(before)
    await select(name).click()
    await option(after).click()
    await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
    await expect.element(select(name)).toHaveTextContent(after)

    await select(name).click()
    await expect.element(option(after)).toHaveAttribute("aria-selected", "true")
  })

  it.each([
    ["p-select-5", Beside, "Select framework"],
    ["p-select-8", WithIcon, "Select framework with icon"]
  ])("%s: opens below its trigger", async (_name, Particle, name) => {
    mounted = await mount(Particle)
    await select(name).click()
    await expect.element(option("Vite")).toBeVisible()
    await expect.poll(() => listTop() - bottomOf(name)).toBeGreaterThanOrEqual(4)
    await option("Vite").click()
    await expect.element(select(name)).toHaveTextContent("Vite")
  })

  it("p-select-6: picks from either of two named groups", async () => {
    mounted = await mount(Groups)
    await select("Select framework").click()
    await expect.element(page.getByRole("group", { name: "Frontend" }).getByRole("option", { name: "Vite" }))
      .toBeVisible()
    await page.getByRole("group", { name: "Backend" }).getByRole("option", { name: "Django" }).click()
    await expect.element(select("Select framework")).toHaveTextContent("Django")
  })

  it("p-select-7: stays open while languages are picked, and counts them", async () => {
    mounted = await mount(Languages)
    const trigger = select("Select languages")
    await expect.element(trigger).toHaveTextContent("JavaScript (+1 more)")
    await trigger.click()
    await option("Go").click()
    await expect.element(trigger).toHaveTextContent("JavaScript (+2 more)")
    await option("Go").click()
    await option("JavaScript").click()
    await expect.element(trigger).toHaveTextContent("TypeScript")
    await option("TypeScript").click()
    await expect.element(trigger).toHaveTextContent("Select languages…")
    await userEvent.keyboard("{Escape}")
    await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
  })

  it("p-select-9: the trigger takes the icon of the picked option", async () => {
    mounted = await mount(Categories)
    const icon = () => select("Select category").element().querySelector("[data-slot=select-value] svg")?.classList
    expect(icon()).toContain("lucide-layers")
    await select("Select category").click()
    await option("Network").click()
    await expect.element(select("Select category")).toHaveTextContent("Network")
    expect(icon()).toContain("lucide-globe")
  })

  it("p-select-10: the trigger takes both lines of the picked option", async () => {
    mounted = await mount(Objects)
    const trigger = select("Select framework with command")
    await expect.element(trigger).toHaveTextContent("Next.jsnpx create-next-app")
    await trigger.click()
    await option("Remix npx create-remix").click()
    await expect.element(trigger).toHaveTextContent("Remixnpx create-remix")
  })

  it("p-select-11: asks for a framework, then submits it", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(FrameworkForm)
    await submit.click()
    await expect.element(page.getByRole("alert")).toHaveTextContent("Please select a value.")
    await expect.element(select("Framework")).toHaveFocus()
    await select("Framework").click()
    await option("Astro").click()
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument()
    await submit.click()
    await expect.poll(() => alert.mock.calls).toEqual([["Framework: astro"]])
    await expect.element(submit).toBeEnabled()
  })
})
