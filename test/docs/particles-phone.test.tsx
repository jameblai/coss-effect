/**
 * Every example of the docs beside coss's, as `compare.tsx` compares them, as
 * it is first drawn on a phone: 390 pixels wide, with a touch screen.
 */
import { afterAll, beforeAll, describe, it, vi } from "vitest"
import { cdp, page } from "vitest/browser"
import { check, compare, differing, names } from "./compare.tsx"

describe("on a phone, an example is the same picture as coss's", () => {
  const touch = (enabled: boolean) => cdp().send("Emulation.setTouchEmulationEnabled", { enabled })

  beforeAll(async () => {
    await page.viewport(390, 800)
    await touch(true)
    await vi.waitUntil(() => matchMedia("(pointer: coarse) and (width: 390px)").matches)
  })
  afterAll(async () => {
    await touch(false)
    await page.viewport(1280, 800)
  })

  it.each(names)("%s", async (name) => {
    // What differs on any screen is named once.
    await check(name in differing ? name : `${name} on a phone`, await compare(name))
  })
})
