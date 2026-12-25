import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Basic } from "../../docs/src/particles/p-slider-1.ts"
import { Particle as Vertical } from "../../docs/src/particles/p-slider-17.ts"
import { Particle as Labelled } from "../../docs/src/particles/p-slider-2.ts"
import { Particle as InForm } from "../../docs/src/particles/p-slider-23.ts"
import { Particle as WithReferences } from "../../docs/src/particles/p-slider-4.ts"
import { Particle as WithTicks } from "../../docs/src/particles/p-slider-5.ts"
import { Particle as Range } from "../../docs/src/particles/p-slider-7.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const thumb = (name: string) => page.getByRole("slider", { name })
const text = (name: string) => page.getByText(name, { exact: true })
const centre = (element: Element) => {
  const { height, left, top, width } = element.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2 }
}
const focus = (name: string) => (thumb(name).element() as HTMLElement).focus()

describe("the examples of the slider page", () => {
  it("p-slider-1: goes where it is pressed", async () => {
    mounted = await mount(Basic)
    await expect.element(thumb("Value")).toHaveValue("50")
    await userEvent.click(document.querySelector("[data-slot=slider-control]")!, { position: { x: 2, y: 2 } })
    await expect.element(thumb("Value")).toHaveValue("0")
  })

  it("p-slider-2: its label names it, and the value beside it follows", async () => {
    mounted = await mount(Labelled)
    await expect.element(page.getByRole("status")).toHaveTextContent("50")
    await text("Opacity").click()
    await expect.element(thumb("Opacity")).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect.element(page.getByRole("status")).toHaveTextContent("51")
  })

  it("p-slider-4: runs from 5 to 35, as its labels say", async () => {
    mounted = await mount(WithReferences)
    focus("Storage size in GB")
    await userEvent.keyboard("{Home}")
    await expect.element(thumb("Storage size in GB")).toHaveValue("5")
    await userEvent.keyboard("{End}")
    await expect.element(thumb("Storage size in GB")).toHaveValue("35")
  })

  it("p-slider-5: stands over the tick of its value", async () => {
    mounted = await mount(WithTicks)
    focus("Value selector")
    const over = (value: string) =>
      Math.abs(centre(document.querySelector("[data-slot=slider-thumb]")!).x - centre(text(value).element()).x)
    for (const [key, value] of [["{Home}", "0"], ["{ArrowRight}{ArrowRight}", "2"], ["{End}", "12"]] as const) {
      await userEvent.keyboard(key)
      await expect.element(thumb("Value selector")).toHaveValue(value)
      expect(over(value)).toBeLessThan(3)
    }
  })

  it("p-slider-7: each thumb moves its own end of the range", async () => {
    mounted = await mount(Range)
    focus("Minimum value")
    await userEvent.keyboard("{ArrowRight}")
    await expect.element(thumb("Minimum value")).toHaveValue("26")
    await userEvent.tab()
    await expect.element(thumb("Maximum value")).toHaveFocus()
    await userEvent.keyboard("{End}")
    await expect.element(thumb("Maximum value")).toHaveValue("100")
    await expect.element(thumb("Minimum value")).toHaveValue("26")
  })

  it("p-slider-17: goes up with the arrow up", async () => {
    mounted = await mount(Vertical)
    const height = () => centre(document.querySelector("[data-slot=slider-thumb]")!).y
    const start = height()
    focus("Value")
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}")
    await expect.element(thumb("Value")).toHaveValue("53")
    expect(height()).toBeLessThan(start)
  })

  it("p-slider-23: shows and submits both ends of the volume", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(InForm)
    await expect.element(page.getByRole("group", { name: "Volume" })).toBeVisible()
    await expect.element(thumb("Minimum volume")).toHaveAccessibleDescription("Choose a value between 0 and 100")
    focus("Maximum volume")
    await userEvent.keyboard("{ArrowLeft}")
    await expect.element(page.getByRole("status")).toHaveTextContent("25 – 74")
    await page.getByRole("button", { name: "Submit" }).click()
    await expect.element(page.getByRole("button")).toBeDisabled()
    await expect.poll(() => alert.mock.calls).toEqual([["Volume: 25, 74"]])
    await expect.element(page.getByRole("button", { name: "Submit" })).toBeEnabled()
  })
})
