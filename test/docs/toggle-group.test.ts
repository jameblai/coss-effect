import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Default } from "../../docs/src/particles/p-toggle-group-1.ts"
import { Particle as Small } from "../../docs/src/particles/p-toggle-group-2.ts"
import { Particle as Large } from "../../docs/src/particles/p-toggle-group-3.ts"
import { Particle as Outline } from "../../docs/src/particles/p-toggle-group-4.ts"
import { Particle as Vertical } from "../../docs/src/particles/p-toggle-group-5.ts"
import { Particle as DisabledItem } from "../../docs/src/particles/p-toggle-group-7.ts"
import { Particle as Multiple } from "../../docs/src/particles/p-toggle-group-8.ts"
import { Particle as WithTooltips } from "../../docs/src/particles/p-toggle-group-9.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const item = (format: string) => page.getByRole("button", { name: `Toggle ${format}` })
const pressed = () =>
  page.getByRole("button", { pressed: true }).elements().map((element) => element.getAttribute("aria-label"))

describe("the examples of the toggle group page", () => {
  it.each([
    ["p-toggle-group-1", Default],
    ["p-toggle-group-2", Small],
    ["p-toggle-group-3", Large],
    ["p-toggle-group-4", Outline]
  ])("%s: starts with bold, and presses one format at a time or none", async (_name, Particle) => {
    mounted = await mount(Particle)
    expect(pressed()).toEqual(["Toggle bold"])
    await item("italic").click()
    await expect.poll(pressed).toEqual(["Toggle italic"])
    await item("italic").click()
    await expect.poll(pressed).toEqual([])
  })

  it("p-toggle-group-5: Down moves to the format below, and Space presses it", async () => {
    mounted = await mount(Vertical)
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    await expect.element(item("italic")).toHaveFocus()
    await userEvent.keyboard(" ")
    await expect.poll(pressed).toEqual(["Toggle italic"])
  })

  it("p-toggle-group-7: the disabled format can't be pressed, and the arrow keys pass it", async () => {
    mounted = await mount(DisabledItem)
    await expect.element(item("italic")).toBeDisabled()
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}")
    await expect.element(item("underline")).toHaveFocus()
    await userEvent.keyboard(" ")
    await expect.poll(pressed).toEqual(["Toggle underline"])
  })

  it("p-toggle-group-8: keeps every format that is pressed", async () => {
    mounted = await mount(Multiple)
    await item("underline").click()
    await expect.poll(pressed).toEqual(["Toggle bold", "Toggle underline"])
    await item("bold").click()
    await expect.poll(pressed).toEqual(["Toggle underline"])
  })

  it("p-toggle-group-9: shows an item's hint on hover and on the arrow keys, and still presses it", async () => {
    mounted = await mount(WithTooltips)
    const hint = (text: string) => page.getByText(text, { exact: true })
    await userEvent.hover(item("underline"))
    await expect.element(hint("Underline")).toBeVisible()
    await item("underline").click()
    await expect.poll(pressed).toEqual(["Toggle bold", "Toggle underline"])
    await userEvent.keyboard("{ArrowLeft}")
    await expect.element(item("italic")).toHaveFocus()
    await expect.element(hint("Italic")).toBeVisible()
    await expect.element(hint("Underline")).not.toBeVisible()
  })
})
