import { afterEach, describe, expect, it, vi } from "vitest"
import { page } from "vitest/browser"
import { Particle as Frameworks } from "../../docs/src/particles/p-checkbox-group-1.ts"
import { Particle as WithDisabled } from "../../docs/src/particles/p-checkbox-group-2.ts"
import { Particle as WithParent } from "../../docs/src/particles/p-checkbox-group-3.ts"
import { Particle as Nested } from "../../docs/src/particles/p-checkbox-group-4.ts"
import { Particle as InForm } from "../../docs/src/particles/p-checkbox-group-5.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

const group = (name: string) => page.getByRole("group", { name })
const text = (name: string) => page.getByText(name, { exact: true })
/** Each checkbox under its label: checked, not, or mixed. */
const boxes = () =>
  Object.fromEntries(
    page.getByRole("checkbox").elements().map((
      box
    ) => [box.closest("label")!.textContent, box.getAttribute("aria-checked")])
  )

describe("the examples of the checkbox group page", () => {
  it("p-checkbox-group-1: a label checks its own box, and keeps the others", async () => {
    mounted = await mount(Frameworks)
    await expect.element(group("Select frameworks")).toBeVisible()
    await text("Astro").click()
    await expect.poll(boxes).toEqual({ "Next.js": "true", Vite: "false", Astro: "true" })
    await text("Next.js").click()
    await expect.poll(boxes).toEqual({ "Next.js": "false", Vite: "false", Astro: "true" })
  })

  it("p-checkbox-group-2: the disabled one can't be checked", async () => {
    mounted = await mount(WithDisabled)
    await expect.element(page.getByRole("checkbox", { name: "Vite" })).toBeDisabled()
    await text("Vite").click({ force: true })
    await text("Astro").click()
    await expect.poll(boxes).toEqual({ "Next.js": "true", Vite: "false", Astro: "true" })
  })

  it("p-checkbox-group-3: the parent is mixed while some are checked, and checks them all", async () => {
    mounted = await mount(WithParent)
    await expect.element(group("Frameworks")).toBeVisible()
    await text("Vite").click()
    await expect.poll(boxes).toEqual({ Frameworks: "mixed", "Next.js": "false", Vite: "true", Astro: "false" })
    await text("Frameworks").click()
    await expect.poll(boxes).toEqual({ Frameworks: "true", "Next.js": "true", Vite: "true", Astro: "true" })
    await text("Frameworks").click()
    await expect.poll(boxes).toEqual({ Frameworks: "false", "Next.js": "false", Vite: "false", Astro: "false" })
  })

  it("p-checkbox-group-4: a box in the inner group counts in both parents", async () => {
    mounted = await mount(Nested)
    await expect.element(group("User Permissions")).toBeVisible()
    await expect.element(group("Manage Users")).toBeVisible()
    /** The two parents, the outer boxes, and the inner ones. */
    const state = () => {
      const {
        "Access Reports": reports,
        "Manage Users": inner,
        "User Permissions": outer,
        "View Dashboard": view,
        ...users
      } = boxes()
      return [outer, inner, [view, reports], Object.values(users)]
    }
    const none = ["false", "false", ["false", "false"], ["false", "false", "false", "false"]]
    const all = ["true", "true", ["true", "true"], ["true", "true", "true", "true"]]

    await text("Edit User").click()
    await expect.poll(state).toEqual(["mixed", "mixed", ["false", "false"], ["false", "true", "false", "false"]])
    await text("Manage Users").click()
    await expect.poll(state).toEqual(["mixed", "true", ["false", "false"], ["true", "true", "true", "true"]])
    await text("User Permissions").click()
    await expect.poll(state).toEqual(all)
    await text("Create User").click()
    await expect.poll(state).toEqual(["mixed", "mixed", ["true", "true"], ["false", "true", "true", "true"]])
    await text("User Permissions").click()
    await expect.poll(state).toEqual(all)
    await text("User Permissions").click()
    await expect.poll(state).toEqual(none)
  })

  it("p-checkbox-group-5: submits the checked ones, or none", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(InForm)
    const submit = page.getByRole("button", { name: "Submit" })
    await expect.element(group("Frameworks")).toBeVisible()
    await text("Astro").click()
    await submit.click()
    await expect.element(page.getByRole("button")).toBeDisabled()
    await expect.poll(() => alert.mock.calls).toEqual([["Selected: next, astro"]])
    await expect.element(submit).toBeEnabled()
    await text("Next.js").click()
    await text("Astro").click()
    await submit.click()
    await expect.poll(() => alert.mock.lastCall).toEqual(["Selected: none"])
  })
})
