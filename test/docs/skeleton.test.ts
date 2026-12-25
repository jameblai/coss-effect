import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Particle as Users } from "../../docs/src/particles/p-skeleton-1.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

describe("the examples of the skeleton page", () => {
  it("p-skeleton-1: each user takes the place of its skeleton once it has loaded", async () => {
    mounted = await mount(Users)
    const names = () => page.getByRole("heading").elements().map((heading) => heading.textContent)
    const skeletons = () => document.querySelectorAll("[data-slot=skeleton]").length
    expect(names()).toEqual([])
    expect(skeletons()).toBe(15)

    await expect.poll(names, { timeout: 5000 }).toEqual(["Sarah Johnson"])
    expect(skeletons()).toBe(10)
    await expect.poll(names, { timeout: 5000 }).toEqual(["Sarah Johnson", "Mark Bennett Andersson", "Alex Rivera"])
    expect(skeletons()).toBe(0)
    await expect.element(page.getByRole("button", { name: "Follow" })).toHaveLength(3)
  })
})
