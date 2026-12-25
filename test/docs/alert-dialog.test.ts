import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as DeleteAccount } from "../../docs/src/particles/p-alert-dialog-1.ts"
import { Particle as BareFooter } from "../../docs/src/particles/p-alert-dialog-2.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

describe("the examples of the alert dialog page", () => {
  it.each([["p-alert-dialog-1", DeleteAccount], ["p-alert-dialog-2", BareFooter]])(
    "%s: stays open until it is answered",
    async (_name, Particle) => {
      mounted = await mount(Particle)
      const trigger = page.getByRole("button", { name: "Delete Account" })
      const question = page.getByRole("alertdialog", { name: "Are you absolutely sure?" })
      for (const answer of ["Cancel", "Delete Account"]) {
        await trigger.click()
        await expect.element(question).toBeVisible()
        await userEvent.click(document.body, { position: { x: 5, y: 5 } })
        await mounted.settle()
        await expect.element(question).toBeVisible()
        await question.getByRole("button", { name: answer }).click()
        await expect.element(question).not.toBeInTheDocument()
      }
    }
  )
})
