import { afterEach, describe, expect, it, vi } from "vitest"
import { page } from "vitest/browser"
import { Particle as Loading } from "../../docs/src/particles/p-progress-1.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

describe("the examples of the progress page", () => {
  it("p-progress-1: loads a little more each second, up to the end", async () => {
    vi.spyOn(Math, "random").mockReturnValue(1)
    mounted = await mount(Loading)
    const bar = page.getByRole("progressbar", { name: "Loading progress" })
    const value = () => Number(bar.element().getAttribute("aria-valuenow"))
    const seen = new Set([value()])
    const observer = new MutationObserver(() => seen.add(value()))
    observer.observe(bar.element(), { attributes: true })
    await expect.poll(value, { timeout: 10_000 }).toBe(100)
    observer.disconnect()
    expect([...seen]).toEqual([20, 45, 70, 95, 100])
  })
})
