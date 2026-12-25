import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Particle as OneOpen } from "../../docs/src/particles/p-accordion-1.ts"
import { Particle as Single } from "../../docs/src/particles/p-accordion-2.ts"
import { Particle as Multiple } from "../../docs/src/particles/p-accordion-3.ts"
import { Particle as Controlled } from "../../docs/src/particles/p-accordion-4.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const what = "What is Effect UI?"
const how = "How do I get started?"
const may = "Can I use it for my project?"
const question = (name: string) => page.getByRole("button", { name })
const answer = (name: string) => page.getByRole("region", { name })

describe("the examples of the accordion page", () => {
  it("p-accordion-1: starts with the last answer open, and closes it for another", async () => {
    mounted = await mount(OneOpen)
    await expect.element(answer(may)).toHaveTextContent("Of course! Effect UI is free and open source.")
    await question(what).click()
    await expect.element(answer(what)).toBeVisible()
    await expect.element(answer(may)).not.toBeInTheDocument()
  })

  it("p-accordion-2: starts closed, and shows one answer at a time", async () => {
    mounted = await mount(Single)
    await expect.element(page.getByRole("region")).not.toBeInTheDocument()
    await question(what).click()
    await question(how).click()
    await expect.element(answer(how)).toBeVisible()
    await expect.element(answer(what)).not.toBeInTheDocument()
  })

  it("p-accordion-3: keeps the answers that are open", async () => {
    mounted = await mount(Multiple)
    await question(what).click()
    await question(how).click()
    await expect.element(answer(what)).toBeVisible()
    await expect.element(answer(how)).toBeVisible()
    await question(what).click()
    await expect.element(answer(what)).not.toBeInTheDocument()
    await expect.element(answer(how)).toBeVisible()
  })

  it("p-accordion-4: the button opens two at once, a question still only its own, and the line lists them", async () => {
    mounted = await mount(Controlled)
    await expect.element(page.getByText("Open items: None")).toBeVisible()
    await question("Open First Two").click()
    await expect.element(answer(what)).toBeVisible()
    await expect.element(answer(how)).toBeVisible()
    await expect.element(page.getByText("Open items: item-1, item-2")).toBeVisible()
    await question(may).click()
    await expect.element(answer(may)).toBeVisible()
    await expect.element(page.getByText("Open items: item-3")).toBeVisible()
    await expect.element(answer(what)).not.toBeInTheDocument()
  })
})
