import { Icon } from "#lib/icons"
import { Toggle, toggleVariants } from "#ui/toggle"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Toggle as CossToggle, toggleVariants as cossToggleVariants } from "@coss/ui/components/toggle"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import type { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"
import {
  BoldIcon as CossBoldIcon,
  ItalicIcon as CossItalicIcon,
  UnderlineIcon as CossUnderlineIcon
} from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const BoldIcon = (h: Html.H<never>) =>
  Icon(h, "bold", [["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }]])
const ItalicIcon = (h: Html.H<never>) =>
  Icon(h, "italic", [
    ["line", { x1: "19", x2: "10", y1: "4", y2: "4" }],
    ["line", { x1: "14", x2: "5", y1: "20", y2: "20" }],
    ["line", { x1: "15", x2: "9", y1: "4", y2: "20" }]
  ])
const UnderlineIcon = (h: Html.H<never>) =>
  Icon(h, "underline", [
    ["path", { d: "M6 4v6a6 6 0 0 0 12 0V4" }],
    ["line", { x1: "4", x2: "20", y1: "20", y2: "20" }]
  ])

const off = { pressed: false }
const on = { pressed: true }

/** Draws a case in the dark theme. */
const inTheDark = () => document.documentElement.classList.add("dark")
afterEach(async () => {
  document.documentElement.classList.remove("dark")
  await page.viewport(1280, 800)
})

describe("toggle", () => {
  it("default", async () => {
    const result = await parity({
      reference: <CossToggle>Toggle</CossToggle>,
      effect: (h) => Toggle(h, { props: off }).children("Toggle")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("default pressed", async () => {
    const result = await parity({
      reference: <CossToggle defaultPressed>Toggle</CossToggle>,
      effect: (h) => Toggle(h, { props: on }).children("Toggle")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline", async () => {
    const result = await parity({
      reference: <CossToggle variant="outline">Outline Toggle</CossToggle>,
      effect: (h) => Toggle(h, { variant: "outline", props: off }).children("Outline Toggle")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline pressed", async () => {
    const result = await parity({
      reference: <CossToggle pressed variant="outline">Outline Toggle</CossToggle>,
      effect: (h) => Toggle(h, { variant: "outline", props: on }).children("Outline Toggle")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("outline with an icon", async () => {
    const result = await parity({
      reference: (
        <CossToggle aria-label="Toggle bold" variant="outline">
          <CossBoldIcon />
        </CossToggle>
      ),
      effect: (h) =>
        Toggle(h, { variant: "outline", props: off }).attr("aria-label", "Toggle bold").children(BoldIcon(h))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("default with an icon, pressed", async () => {
    const result = await parity({
      reference: (
        <CossToggle aria-label="Toggle bold" pressed>
          <CossBoldIcon />
        </CossToggle>
      ),
      effect: (h) => Toggle(h, { props: on }).attr("aria-label", "Toggle bold").children(BoldIcon(h))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("small", async () => {
    const result = await parity({
      reference: <CossToggle size="sm" variant="outline">Small</CossToggle>,
      effect: (h) => Toggle(h, { size: "sm", variant: "outline", props: off }).children("Small")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("small default variant with an icon", async () => {
    const result = await parity({
      reference: (
        <CossToggle aria-label="Toggle italic" size="sm">
          <CossItalicIcon />
        </CossToggle>
      ),
      effect: (h) => Toggle(h, { size: "sm", props: off }).attr("aria-label", "Toggle italic").children(ItalicIcon(h))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("large", async () => {
    const result = await parity({
      reference: <CossToggle size="lg" variant="outline">Large</CossToggle>,
      effect: (h) => Toggle(h, { size: "lg", variant: "outline", props: off }).children("Large")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("large pressed with an icon", async () => {
    const result = await parity({
      reference: (
        <CossToggle aria-label="Toggle underline" pressed size="lg">
          <CossUnderlineIcon />
        </CossToggle>
      ),
      effect: (h) =>
        Toggle(h, { size: "lg", props: on }).attr("aria-label", "Toggle underline").children(UnderlineIcon(h))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossToggle disabled variant="outline">Disabled</CossToggle>,
      effect: (h) => Toggle(h, { variant: "outline", props: { pressed: false, disabled: true } }).children("Disabled")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("disabled and pressed", async () => {
    const result = await parity({
      reference: <CossToggle disabled pressed>Disabled</CossToggle>,
      effect: (h) => Toggle(h, { props: { pressed: true, disabled: true } }).children("Disabled")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a class wins over the look's", async () => {
    const result = await parity({
      reference: <CossToggle className="rounded-full px-4" variant="outline">Pill</CossToggle>,
      effect: (h) => Toggle(h, { class: "rounded-full px-4", variant: "outline", props: off }).children("Pill")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a row of icon toggles", async () => {
    const result = await parity({
      reference: (
        <div className="flex items-center gap-1">
          <CossToggle aria-label="Toggle bold" variant="outline">
            <CossBoldIcon />
          </CossToggle>
          <CossToggle aria-label="Toggle italic" defaultPressed variant="outline">
            <CossItalicIcon />
          </CossToggle>
          <CossToggle aria-label="Toggle underline" variant="outline">
            <CossUnderlineIcon />
          </CossToggle>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex items-center gap-1").children(
          Toggle(h, { variant: "outline", props: off }).attr("aria-label", "Toggle bold").children(BoldIcon(h)),
          Toggle(h, { variant: "outline", props: on }).attr("aria-label", "Toggle italic").children(ItalicIcon(h)),
          Toggle(h, { variant: "outline", props: off }).attr("aria-label", "Toggle underline").children(
            UnderlineIcon(h)
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("every size on a small screen", async () => {
    await page.viewport(400, 800)
    const sizes = ["sm", "default", "lg"] as const
    const result = await parity({
      reference: (
        <div className="flex gap-2">
          {sizes.map((size) => (
            <CossToggle key={size} size={size} variant="outline">
              <CossBoldIcon />Bold
            </CossToggle>
          ))}
        </div>
      ),
      effect: (h) =>
        h.div.class("flex gap-2").children(
          sizes.map((size) => Toggle(h, { size, variant: "outline", props: off }).children(BoldIcon(h), "Bold"))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("focused with the keyboard", async () => {
    const result = await parity({
      reference: <CossToggle variant="outline">Focus</CossToggle>,
      effect: (h) => Toggle(h, { variant: "outline", props: off }).children("Focus"),
      interact: (body) => {
        body.querySelector<HTMLElement>("[data-slot=toggle]")!.focus({ focusVisible: true } as FocusOptions)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("as a tooltip trigger, on", async () => {
    const result = await parity({
      reference: (
        <div className="flex">
          <CossTooltip>
            <CossTooltipTrigger render={<CossToggle aria-label="Remove bookmark" defaultPressed />}>
              <CossBoldIcon />
            </CossTooltipTrigger>
            <CossTooltipPopup>Remove bookmark</CossTooltipPopup>
          </CossTooltip>
        </div>
      ),
      effect: (h) =>
        Tooltip(h, {
          props: { open: false, ...tooltipDefaults },
          onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
          view: (tooltip) =>
            h.div.class("flex").children(
              Toggle(h, { props: on, element: TooltipTrigger(h, tooltip) })
                .attr("aria-label", "Remove bookmark")
                .children(BoldIcon(h)),
              TooltipPopup(h, tooltip).children("Remove bookmark")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const variant of ["default", "outline"] as const) {
    for (const pressed of [false, true]) {
      for (const theme of ["light", "dark"]) {
        it(`${variant}${pressed ? ", pressed" : ""}, hovered, in the ${theme} theme, beside one at rest`, async () => {
          if (theme === "dark") inTheDark()
          const result = await parity({
            reference: (
              <div className="flex gap-2 p-4">
                <CossToggle pressed={pressed} variant={variant}>Hover</CossToggle>
                <CossToggle pressed={pressed} variant={variant}>Rest</CossToggle>
              </div>
            ),
            effect: (h) =>
              h.div.class("flex gap-2 p-4").children(
                Toggle(h, { variant, props: { pressed } }).children("Hover"),
                Toggle(h, { variant, props: { pressed } }).children("Rest")
              ),
            interact: (body) => userEvent.hover(body.querySelector("[data-slot=toggle]")!)
          })
          expect(result.pixels).toEqual([])
          expect(result.rendered).toEqual([])
        })
      }
    }
  }

  it("toggleVariants joins a class that conflicts and drops none", () => {
    for (const variant of ["default", "outline"] as const) {
      for (const size of ["sm", "default", "lg"] as const) {
        expect(toggleVariants({ class: "h-12 px-4", size, variant })).toBe(
          cossToggleVariants({ className: "h-12 px-4", size, variant })
        )
      }
    }
  })
})
