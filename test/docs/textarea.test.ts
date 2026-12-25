import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Contact } from "../../docs/src/particles/p-textarea-6.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

describe("the examples of the textarea page", () => {
  it("p-textarea-6: asks for a message, then submits it and waits", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => undefined)
    mounted = await mount(Contact)
    const message = page.getByRole("textbox", { name: "Message" })
    const error = page.getByRole("alert")
    const submit = page.getByRole("button", { name: "Submit" })
    await submit.click()
    await expect.element(error).toHaveTextContent("This field is required.")
    await expect.element(message).toHaveFocus()
    await userEvent.keyboard("Hello{Enter}there")
    await expect.element(error).not.toBeInTheDocument()

    await submit.click()
    await expect.element(page.getByRole("button")).toBeDisabled()
    await expect.poll(() => alert.mock.calls).toEqual([["Message: Hello\nthere"]])
    await expect.element(submit).toBeEnabled()
  })
})
