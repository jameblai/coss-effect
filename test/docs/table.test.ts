import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Particle as Selection } from "../../docs/src/particles/p-table-6.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const checkbox = (name: string) => page.getByRole("checkbox", { name })

describe("the examples of the table page", () => {
  it("p-table-6: selects a row, then all, and none again", async () => {
    mounted = await mount(Selection)
    const all = checkbox("Select all")
    const selected = () =>
      Array.from(document.querySelectorAll("[data-state=selected]"), (row) => row.children[1]!.textContent)

    await checkbox("Select Mobile App").click()
    await expect.poll(selected).toEqual(["Mobile App"])
    await expect.element(all).toBePartiallyChecked()

    await all.click()
    await expect.element(all).toBeChecked()
    expect(selected()).toHaveLength(6)

    await checkbox("Select Website Redesign").click()
    await expect.element(all).toBePartiallyChecked()
    expect(selected()).toHaveLength(5)

    await all.click()
    await all.click()
    await expect.poll(selected).toEqual([])
    await expect.element(all).not.toBeChecked()
  })
})
