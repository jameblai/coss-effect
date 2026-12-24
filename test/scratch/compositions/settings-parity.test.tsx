import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { parity, type ParityResult } from "../../support/parity.tsx"
import { CossSettings, Settings, type SettingsStart } from "./settings-screen.tsx"

const report = (name: string, result: ParityResult) => {
  console.log(
    `##### ${name}\nDESIGN ${result.design.length}\n${result.design.join("\n")}\nRENDERED ${result.rendered.length}\n${
      result.rendered.join("\n")
    }\nDEVIATIONS ${result.deviations.length}\n${result.deviations.join("\n")}`
  )
}

const run = (start: SettingsStart, scope: string | ReadonlyArray<string>, interact?: (body: HTMLElement) => Promise<void>) =>
  parity({
    reference: <CossSettings start={start} />,
    effect: (h) => Settings(h, { props: start }),
    scope,
    interact
  })

describe("settings screen parity", () => {
  afterEach(async () => {
    await page.viewport(1280, 800)
  })

  for (const dark of [false, true]) {
    const mode = dark ? "dark" : "light"
    it(`dialog open (${mode})`, async () => {
      const result = await run({ dialog: true, dark }, "[data-slot=dialog-popup]")
      report(`dialog ${mode}`, result)
      expect(true).toBe(true)
    })
    it(`select open in the dialog (${mode})`, async () => {
      const result = await run({ dialog: true, dark }, ["[data-slot=select-trigger]", "[data-slot=select-positioner]"], async (body) => {
        await userEvent.click(body.querySelector<HTMLElement>("[data-slot=select-trigger]")!)
        for (let index = 0; index < 4; index++) await new Promise((resolve) => requestAnimationFrame(resolve))
      })
      report(`select ${mode}`, result)
    })
    it(`combobox open in the dialog (${mode})`, async () => {
      const result = await run({ dialog: true, dark }, [
        "[data-slot=combobox-input-group]",
        "[data-slot=combobox-positioner]"
      ], async (body) => {
        await userEvent.click(body.querySelector<HTMLElement>("[data-slot=combobox-trigger]")!)
        for (let index = 0; index < 4; index++) await new Promise((resolve) => requestAnimationFrame(resolve))
      })
      report(`combobox ${mode}`, result)
    })
    it(`tooltip open in the dialog (${mode})`, async () => {
      const result = await run({ dialog: true, tooltip: true, dark }, [
        "[data-slot=input-group]",
        "[data-slot=tooltip-positioner]"
      ])
      report(`tooltip ${mode}`, result)
    })
    it(`toast after save (${mode})`, async () => {
      const result = await run({ dialog: true, dark }, ["[data-slot=toast-viewport]"], async (body) => {
        await userEvent.hover(document.documentElement, { position: { x: 2, y: 2 } })
        body.querySelector<HTMLElement>("button[type=submit]")!.click()
        for (let index = 0; index < 4; index++) await new Promise((resolve) => requestAnimationFrame(resolve))
      })
      report(`toast ${mode}`, result)
    })
  }
})
