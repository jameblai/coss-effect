import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as LinkPreview } from "../../docs/src/particles/p-preview-card-1.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

describe("the examples of the preview card page", () => {
  it("p-preview-card-1: shows the card while the pointer is on the link or the card", async () => {
    mounted = await mount(LinkPreview)
    const card = page.getByText("Beautifully designed components that you can copy and paste into your apps.")
    await userEvent.hover(page.getByRole("link", { name: "coss.com/ui" }))
    await expect.element(card).toBeVisible()
    await userEvent.hover(card)
    await mounted.settle()
    await expect.element(card).toBeVisible()
    // The link stands in the corner of the page, and the card under it.
    await userEvent.hover(document.body, { position: { x: 400, y: 5 } })
    await expect.element(card).not.toBeInTheDocument()
  })
})
