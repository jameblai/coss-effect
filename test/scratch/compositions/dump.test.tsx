import { it } from "vitest"
import { userEvent } from "vitest/browser"
import { parity } from "../../support/parity.tsx"
import { CossSettings, Settings } from "./settings-screen.tsx"

const pick = (html: string, selector: string) => {
  const doc = new DOMParser().parseFromString(html, "text/html")
  return Array.from(doc.querySelectorAll(selector), (el) => el.outerHTML.replace(/class="[^"]*"/g, 'class="…"').replace(/_1b_Host[A-Za-z0-9_]*SettingsForm_2j__2l_/g, "ID")).join("\n---\n")
}

it("dump", async () => {
  const result = await parity({
    reference: <CossSettings start={{ dialog: true }} />,
    effect: (h) => Settings(h, { props: { dialog: true } }),
    scope: "[data-slot=toast-viewport]",
    interact: async (body) => {
      await userEvent.hover(document.documentElement, { position: { x: 2, y: 2 } })
      body.querySelector<HTMLElement>("button[type=submit]")!.click()
      for (let index = 0; index < 4; index++) await new Promise((resolve) => requestAnimationFrame(resolve))
    }
  })
  for (const selector of ["[data-slot=toast-viewport]"]) {
    console.log("REF " + selector + "\n" + pick(result.referenceHtml, selector))
    console.log("EFF " + selector + "\n" + pick(result.effectHtml, selector))
  }
})
