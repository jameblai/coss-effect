import { Toggle as CossToggle } from "@coss/ui/components/toggle"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import type { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"
import { BoldIcon as CossBoldIcon, ItalicIcon as CossItalicIcon, UnderlineIcon as CossUnderlineIcon } from "lucide-react"
import { describe, expect, it } from "vitest"
import { Icon } from "#lib/icons"
import { Toggle } from "#ui/toggle"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { parity } from "../support/parity.tsx"

const BoldIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "bold", [["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }]])
const ItalicIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "italic", [
    ["line", { x1: "19", x2: "10", y1: "4", y2: "4" }],
    ["line", { x1: "14", x2: "5", y1: "20", y2: "20" }],
    ["line", { x1: "15", x2: "9", y1: "4", y2: "20" }]
  ])
const UnderlineIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "underline", [
    ["path", { d: "M6 4v6a6 6 0 0 0 12 0V4" }],
    ["line", { x1: "4", x2: "20", y1: "20", y2: "20" }]
  ])

const off = { pressed: false }
const on = { pressed: true }

describe("toggle", () => {
  it("default", async () => {
    const result = await parity({
      reference: <CossToggle>Toggle</CossToggle>,
      effect: (h) => Toggle(h, { props: off }).children("Toggle")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("default pressed", async () => {
    const result = await parity({
      reference: <CossToggle defaultPressed>Toggle</CossToggle>,
      effect: (h) => Toggle(h, { props: on }).children("Toggle")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("outline", async () => {
    const result = await parity({
      reference: <CossToggle variant="outline">Outline Toggle</CossToggle>,
      effect: (h) => Toggle(h, { variant: "outline", props: off }).children("Outline Toggle")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("outline pressed", async () => {
    const result = await parity({
      reference: <CossToggle pressed variant="outline">Outline Toggle</CossToggle>,
      effect: (h) => Toggle(h, { variant: "outline", props: on }).children("Outline Toggle")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("outline with an icon", async () => {
    const result = await parity({
      reference: (
        <CossToggle aria-label="Toggle bold" variant="outline">
          <CossBoldIcon />
        </CossToggle>
      ),
      effect: (h) => Toggle(h, { variant: "outline", props: off }).attr("aria-label", "Toggle bold").children(BoldIcon(h))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("small", async () => {
    const result = await parity({
      reference: <CossToggle size="sm" variant="outline">Small</CossToggle>,
      effect: (h) => Toggle(h, { size: "sm", variant: "outline", props: off }).children("Small")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("large", async () => {
    const result = await parity({
      reference: <CossToggle size="lg" variant="outline">Large</CossToggle>,
      effect: (h) => Toggle(h, { size: "lg", variant: "outline", props: off }).children("Large")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("large pressed with an icon", async () => {
    const result = await parity({
      reference: (
        <CossToggle aria-label="Toggle underline" pressed size="lg">
          <CossUnderlineIcon />
        </CossToggle>
      ),
      effect: (h) => Toggle(h, { size: "lg", props: on }).attr("aria-label", "Toggle underline").children(UnderlineIcon(h))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossToggle disabled variant="outline">Disabled</CossToggle>,
      effect: (h) => Toggle(h, { variant: "outline", props: { pressed: false, disabled: true } }).children("Disabled")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("disabled and pressed", async () => {
    const result = await parity({
      reference: <CossToggle disabled pressed>Disabled</CossToggle>,
      effect: (h) => Toggle(h, { props: { pressed: true, disabled: true } }).children("Disabled")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a class wins over the look's", async () => {
    const result = await parity({
      reference: <CossToggle className="rounded-full px-4" variant="outline">Pill</CossToggle>,
      effect: (h) => Toggle(h, { class: "rounded-full px-4", variant: "outline", props: off }).children("Pill")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("classes on the element merge like a class", async () => {
    const result = await parity({
      reference: <CossToggle className="rounded-full" size="sm">Pill</CossToggle>,
      effect: (h) => Toggle(h, { element: h.button.class("rounded-full"), size: "sm", props: off }).children("Pill")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
          Toggle(h, { variant: "outline", props: off }).attr("aria-label", "Toggle underline").children(UnderlineIcon(h))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("focused with the keyboard", async () => {
    const result = await parity({
      reference: <CossToggle variant="outline">Focus</CossToggle>,
      effect: (h) => Toggle(h, { variant: "outline", props: off }).children("Focus"),
      interact: (body) => {
        body.querySelector<HTMLElement>("[data-slot=toggle]")!.focus({ focusVisible: true } as FocusOptions)
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("as a tooltip trigger, on", async () => {
    const result = await parity({
      reference: (
        <CossTooltip>
          <CossTooltipTrigger render={<CossToggle aria-label="Remove bookmark" defaultPressed />}>
            <CossBoldIcon />
          </CossTooltipTrigger>
          <CossTooltipPopup>Remove bookmark</CossTooltipPopup>
        </CossTooltip>
      ),
      effect: (h) =>
        Tooltip(h, {
          props: { open: false, ...tooltipDefaults },
          onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
          view: (tooltip) =>
            h.div.class("contents").children(
              Toggle(h, { props: on, element: TooltipTrigger(h, tooltip) })
                .attr("aria-label", "Remove bookmark")
                .children(BoldIcon(h)),
              TooltipPopup(h, tooltip)?.children("Remove bookmark")
            )
        }),
      // An Effect view returns one node: the trigger and the popup share a wrapper that takes no box.
      unwrap: { effect: ["#root > div"] }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by "#root > div")",
        "tooltip-trigger: id "(generated)" is (absent)",
      ]
    `)
  })
})
