import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Basic } from "../../docs/src/particles/p-calendar-1.ts"
import { Particle as CellSize } from "../../docs/src/particles/p-calendar-2.ts"
import { Particle as Range } from "../../docs/src/particles/p-calendar-3.ts"
import { Particle as Dropdowns } from "../../docs/src/particles/p-calendar-4.ts"
import { Particle as Selects } from "../../docs/src/particles/p-calendar-5.ts"
import { Particle as Comboboxes } from "../../docs/src/particles/p-calendar-6.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 6, 15, 12) })
})
afterEach(async () => {
  vi.useRealTimers()
  await mounted?.unmount()
  mounted = undefined
})

const button = (name: string) => page.getByRole("button", { name })
const day = (date: string) => page.getByRole("button", { name: new RegExp(`${date}$`) })
const month = (name: string) => page.getByRole("grid", { name })
const combobox = (name: string) => page.getByRole("combobox", { name })
const selected = () =>
  Array.from(document.querySelectorAll("[aria-selected=true] button"), (button) => button.textContent)

describe("the examples of the calendar page", () => {
  it.each([["p-calendar-1", Basic], ["p-calendar-2", CellSize]])(
    "%s: starts on today, and picks a day of another month",
    async (_name, Particle) => {
      mounted = await mount(Particle)
      await expect.element(day("July 15, 2026")).toHaveAttribute("aria-current", "date")
      expect(selected()).toEqual(["15"])
      await button("Next month").click()
      await expect.element(month("August 2026")).toBeVisible()
      await day("August 12, 2026").click()
      await expect.poll(selected).toEqual(["12"])
    }
  )

  it("p-calendar-3: starts on a week from today, and picks another range with two presses", async () => {
    mounted = await mount(Range)
    await expect.element(month("July 2026")).toBeVisible()
    expect(selected()).toEqual(["15", "16", "17", "18", "19", "20", "21", "22"])
    await day("July 9, 2026").click()
    await day("July 7, 2026").click()
    await expect.poll(selected).toEqual(["7", "8", "9"])
  })

  it.each([["p-calendar-4", Dropdowns], ["p-calendar-5", Selects], ["p-calendar-6", Comboboxes]])(
    "%s: leaves out the days before the first month and after the last",
    async (_name, Particle) => {
      vi.setSystemTime(new Date(2030, 11, 15, 12))
      mounted = await mount(Particle)
      await expect.element(day("December 31, 2030")).toBeVisible()
      await expect.element(day("November 30, 2030")).not.toBeInTheDocument()
      await expect.element(day("January 1, 2031")).not.toBeInTheDocument()
    }
  )

  it("p-calendar-4: goes to the month and the year of the dropdowns, and no further than the last one", async () => {
    mounted = await mount(Dropdowns)
    await combobox("Choose the year").selectOptions("2030")
    await combobox("Choose the month").selectOptions("Dec")
    await expect.element(month("December 2030")).toBeVisible()
    await expect.element(button("Next month")).toBeDisabled()
  })

  it("p-calendar-5: goes to the month and the year picked in the selects", async () => {
    mounted = await mount(Selects)
    await combobox("Choose the month").click()
    await page.getByRole("option", { name: "Feb" }).click()
    await expect.element(month("February 2026")).toBeVisible()
    await combobox("Choose the year").click()
    await page.getByRole("option", { name: "2028" }).click()
    await expect.element(month("February 2028")).toBeVisible()
    await expect.element(combobox("Choose the year")).toHaveTextContent("2028")
  })

  it("p-calendar-6: goes to the year typed over the one it shows, and follows the arrows", async () => {
    mounted = await mount(Comboboxes)
    const year = combobox("Choose the year")
    await year.click()
    await userEvent.keyboard("1987{Enter}")
    await expect.element(month("July 1987")).toBeVisible()
    await expect.element(year).toHaveValue("1987")

    await userEvent.keyboard("20{Escape}")
    await expect.element(year).toHaveValue("1987")
    await expect.element(month("July 1987")).toBeVisible()

    await button("Next month").click()
    await expect.element(combobox("Choose the month")).toHaveValue("Aug")
    await combobox("Choose the month").click()
    await page.getByRole("option", { name: "Dec" }).click()
    await button("Next month").click()
    await expect.element(year).toHaveValue("1988")
  })
})
