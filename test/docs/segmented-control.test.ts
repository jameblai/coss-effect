import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Navigation } from "../../docs/src/particles/p-navigation-1.ts"
import { Particle as SmallNavigation } from "../../docs/src/particles/p-navigation-2.ts"
import { Particle as LargeNavigation } from "../../docs/src/particles/p-navigation-3.ts"
import { Particle as SmallRadios } from "../../docs/src/particles/p-radio-group-7.ts"
import { Particle as Radios } from "../../docs/src/particles/p-radio-group-8.ts"
import { Particle as LargeRadios } from "../../docs/src/particles/p-radio-group-9.ts"
import { Particle as Tabs } from "../../docs/src/particles/p-tabs-1.ts"
import { mount, type Mounted } from "../support/mount.ts"

const address = location.href

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  history.replaceState(history.state, "", address)
})

const pill = () => document.querySelector("[data-slot=segmented-control-indicator]")!.getBoundingClientRect().left
const leftOf = (element: Element) => element.getBoundingClientRect().left

describe("the examples of the segmented control page", () => {
  it.each([
    ["p-radio-group-7", SmallRadios],
    ["p-radio-group-8", Radios],
    ["p-radio-group-9", LargeRadios]
  ])("%s: a click and the arrow keys pick a period, and the pill goes there", async (_name, Particle) => {
    mounted = await mount(Particle)
    const radio = (name: string) =>
      page.getByRole("radiogroup", { name: "Billing period" }).getByRole("radio", { name })
    await expect.element(radio("Monthly")).toBeChecked()
    await radio("Yearly").click()
    await expect.element(radio("Yearly")).toBeChecked()
    await expect.poll(() => pill() - leftOf(radio("Yearly").element())).toBeCloseTo(0, 0)
    await userEvent.keyboard("{ArrowLeft}")
    await expect.element(radio("Monthly")).toBeChecked()
    await expect.poll(() => pill() - leftOf(radio("Monthly").element())).toBeCloseTo(0, 0)
  })

  it.each([
    ["p-navigation-1", Navigation],
    ["p-navigation-2", SmallNavigation],
    ["p-navigation-3", LargeNavigation]
  ])("%s: a link leads to its address and becomes the current one", async (_name, Particle) => {
    mounted = await mount(Particle)
    const link = (name: string) =>
      page.getByRole("navigation", { name: "Project sections" }).getByRole("link", { name })
    await expect.element(link("Overview")).toHaveAttribute("aria-current", "page")
    await link("Settings").click()
    await expect.element(link("Settings")).toHaveAttribute("aria-current", "page")
    await expect.element(link("Overview")).not.toHaveAttribute("aria-current")
    expect(location.hash).toBe("#settings")
    await expect.poll(() => pill() - leftOf(link("Settings").element())).toBeCloseTo(0, 0)
  })

  it("p-tabs-1: a tab shows its panel in place of the last", async () => {
    mounted = await mount(Tabs)
    const panel = (name: string) => page.getByRole("tabpanel", { name })
    await expect.element(panel("Tab 1")).toHaveTextContent("Tab 1 content")
    await page.getByRole("tab", { name: "Tab 3" }).click()
    await expect.element(panel("Tab 3")).toHaveTextContent("Tab 3 content")
    await expect.element(panel("Tab 1")).not.toBeInTheDocument()
  })
})
