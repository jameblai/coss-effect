import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Basic } from "../../docs/src/particles/p-date-picker-1.ts"
import { Particle as Range } from "../../docs/src/particles/p-date-picker-2.ts"
import { Particle as Dropdowns } from "../../docs/src/particles/p-date-picker-3.ts"
import { Particle as Presets } from "../../docs/src/particles/p-date-picker-4.ts"
import { Particle as WithInput } from "../../docs/src/particles/p-date-picker-5.ts"
import { Particle as Closing } from "../../docs/src/particles/p-date-picker-6.ts"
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
const day = (date: string) => page.getByRole("button", { name: new RegExp(`day, ${date}$`) })
const month = (name: string) => page.getByRole("grid", { name })

describe("the examples of the date picker page", () => {
  it("p-date-picker-1: says the picked date, stays open, and opens again on its month", async () => {
    mounted = await mount(Basic)
    await button("Pick a date").click()
    await button("Next month").click()
    await day("August 12, 2026").click()
    await expect.element(button("August 12, 2026")).toBeVisible()
    await button("Next month").click()
    await expect.element(month("September 2026")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect.element(page.getByRole("grid")).not.toBeInTheDocument()
    await button("August 12, 2026").click()
    await expect.element(month("August 2026")).toBeVisible()
  })

  it("p-date-picker-2: says the range once its last day is pressed", async () => {
    mounted = await mount(Range)
    await button("Pick a date range").click()
    await day("July 20, 2026").click()
    await expect.element(button("Pick a date range")).toBeVisible()
    await day("July 5, 2026").click()
    await expect.element(button("Jul 05, 2026 - Jul 20, 2026")).toBeVisible()
  })

  it("p-date-picker-3: goes back to a year that is typed, and no further than this month", async () => {
    mounted = await mount(Dropdowns)
    await page.getByText("Start date").click()
    await expect.element(month("July 2026")).toBeVisible()
    await button("Next month").click({ force: true })
    await expect.element(month("July 2026")).toBeVisible()
    await expect.element(day("August 1, 2026")).not.toBeInTheDocument()

    await page.getByRole("combobox", { name: "Choose the month" }).click()
    await expect.element(page.getByRole("option", { name: "Aug" })).toHaveAttribute("aria-disabled", "true")
    await userEvent.keyboard("{Escape}")

    await page.getByRole("combobox", { name: "Choose the year" }).click()
    await userEvent.keyboard("1990{Enter}")
    await expect.element(month("July 1990")).toBeVisible()
    await page.getByRole("combobox", { name: "Choose the month" }).click()
    await page.getByRole("option", { name: "Nov" }).click()
    await expect.element(month("November 1990")).toBeVisible()
    // November of this year is still to come.
    await page.getByRole("combobox", { name: "Choose the year" }).click()
    await userEvent.keyboard("2026{Enter}")
    await expect.element(month("July 2026")).toBeVisible()
    await day("July 3, 2026").click()
    await userEvent.keyboard("{Escape}")
    await expect.element(button("Start date")).toHaveTextContent("July 3, 2026")
  })

  it("p-date-picker-4: a preset picks its day and shows its month", async () => {
    mounted = await mount(Presets)
    await button("July 15, 2026").click()
    await button("Previous month").click()
    await expect.element(month("June 2026")).toBeVisible()
    await button("In a week").click()
    await expect.element(button("July 22, 2026")).toBeVisible()
    await expect.element(month("July 2026")).toBeVisible()
  })

  it("p-date-picker-5: the calendar and the input hold the same date", async () => {
    mounted = await mount(WithInput)
    const input = page.getByLabelText("Select date").first()
    await input.fill("2027-03-09")
    await button("Select date").click()
    await expect.element(month("March 2027")).toBeVisible()
    await day("March 25, 2027").click()
    await expect.element(input).toHaveValue("2027-03-25")
    // Typed one part at a time: the date is empty until all of it is there.
    // The 4th of April reads the same in the order of any language.
    await input.fill("")
    await input.click({ position: { x: 14, y: 14 } })
    await userEvent.keyboard("04042028")
    await expect.element(input).toHaveValue("2028-04-04")
    await button("Select date").click()
    await expect.element(month("April 2028")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await input.fill("")
    await button("Select date").click()
    await expect.poll(() => document.querySelector("td[aria-selected=true]")).toBeNull()
  })

  it("p-date-picker-6: closes on the picked date", async () => {
    mounted = await mount(Closing)
    await button("Pick a date").click()
    await day("July 21, 2026").click()
    await expect.element(page.getByRole("grid")).not.toBeInTheDocument()
    await expect.element(button("July 21, 2026")).toHaveFocus()
  })
})
