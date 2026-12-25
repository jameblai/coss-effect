import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Small } from "../../docs/src/particles/p-tabs-14.ts"
import { Particle as Large } from "../../docs/src/particles/p-tabs-15.ts"
import { Particle as Underline } from "../../docs/src/particles/p-tabs-2.ts"
import { Particle as Vertical } from "../../docs/src/particles/p-tabs-3.ts"
import { Particle as VerticalUnderline } from "../../docs/src/particles/p-tabs-4.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const tab = (name: string) => page.getByRole("tab", { name })
const panel = (name: string) => page.getByRole("tabpanel", { name })
const boxOf = (element: Element) => element.getBoundingClientRect()
const indicator = () => boxOf(document.querySelector("[data-slot=tab-indicator]")!)

describe("the examples of the tabs page", () => {
  it.each([
    ["p-tabs-14", Small],
    ["p-tabs-15", Large]
  ])("%s: a tab shows its panel, and the pill covers it", async (_name, Particle) => {
    mounted = await mount(Particle)
    await expect.element(panel("Tab 1")).toHaveTextContent("Tab 1 content")
    await tab("Tab 3").click()
    await expect.element(panel("Tab 3")).toHaveTextContent("Tab 3 content")
    await expect.element(panel("Tab 1")).not.toBeInTheDocument()
    await expect.poll(() => indicator().left - boxOf(tab("Tab 3").element()).left).toBeCloseTo(0, 0)
    expect(indicator().height).toBeCloseTo(boxOf(tab("Tab 3").element()).height, 0)
  })

  it("p-tabs-2: the line goes under the tab that is picked", async () => {
    mounted = await mount(Underline)
    await tab("Tab 2").click()
    await expect.element(panel("Tab 2")).toHaveTextContent("Tab 2 content")
    await expect.poll(() => indicator().left - boxOf(tab("Tab 2").element()).left).toBeCloseTo(0, 0)
    expect(indicator().height).toBe(2)
    expect(indicator().top).toBeGreaterThanOrEqual(boxOf(tab("Tab 2").element()).bottom)
  })

  it.each([
    ["p-tabs-3", Vertical],
    ["p-tabs-4", VerticalUnderline]
  ])("%s: Down moves to the next tab and Enter picks it, with the panel beside the list", async (_name, Particle) => {
    mounted = await mount(Particle)
    await tab("Tab 1").click()
    await userEvent.keyboard("{ArrowDown}")
    await expect.element(tab("Tab 2")).toHaveFocus()
    await expect.element(panel("Tab 1")).toBeVisible()
    await userEvent.keyboard("{Enter}")
    await expect.element(panel("Tab 2")).toHaveTextContent("Tab 2 content")
    await expect.poll(() => indicator().top - boxOf(tab("Tab 2").element()).top).toBeCloseTo(0, 0)
    expect(boxOf(panel("Tab 2").element()).left).toBeGreaterThanOrEqual(boxOf(tab("Tab 2").element()).right)
  })
})
