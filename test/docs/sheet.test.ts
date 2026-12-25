import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Profile } from "../../docs/src/particles/p-sheet-1.ts"
import { Particle as Inset } from "../../docs/src/particles/p-sheet-2.ts"
import { Particle as Sides } from "../../docs/src/particles/p-sheet-3.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const button = (name: string) => page.getByRole("button", { name })
const sheet = (name: string) => page.getByRole("dialog", { name })
const field = (name: string) => page.getByRole("textbox", { name })

describe("the examples of the sheet page", () => {
  it.each([["p-sheet-1", Profile], ["p-sheet-2", Inset]])(
    "%s: saves what is typed, and drops it on Cancel",
    async (_name, Particle) => {
      mounted = await mount(Particle)
      await button("Open Sheet").click()
      await userEvent.fill(field("Name"), "Maggie Welsh")
      await userEvent.keyboard("{Enter}")
      await expect.element(sheet("Edit profile")).not.toBeInTheDocument()

      await button("Open Sheet").click()
      await expect.element(field("Name")).toHaveValue("Maggie Welsh")
      await userEvent.fill(field("Username"), "@somebody")
      await button("Cancel").click()
      await expect.element(sheet("Edit profile")).not.toBeInTheDocument()

      await button("Open Sheet").click()
      await expect.element(field("Username")).toHaveValue("@maggie.welsh")
    }
  )

  it("p-sheet-3: each button opens the sheet of its side", async () => {
    mounted = await mount(Sides)
    for (const side of ["Right", "Left", "Top", "Bottom"] as const) {
      await button(`Open ${side}`).click()
      await expect.element(sheet(side)).toBeVisible()
      const { bottom, left, right, top } = sheet(side).element().getBoundingClientRect()
      const gaps = { Bottom: window.innerHeight - bottom, Left: left, Right: window.innerWidth - right, Top: top }
      expect(gaps[side]).toBe(0)
      await userEvent.keyboard("{Escape}")
      await expect.element(sheet(side)).not.toBeInTheDocument()
    }
  })
})
