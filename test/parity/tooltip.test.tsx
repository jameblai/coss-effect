import { Button as CossButton } from "@coss/ui/components/button"
import { Group as CossGroup, GroupSeparator as CossGroupSeparator } from "@coss/ui/components/group"
import { ToggleGroup as CossToggleGroup, ToggleGroupItem as CossToggleGroupItem } from "@coss/ui/components/toggle-group"
import {
  Tooltip as CossTooltip,
  TooltipContent as CossTooltipContent,
  TooltipCreateHandle as CossTooltipCreateHandle,
  TooltipPopup as CossTooltipPopup,
  TooltipProvider as CossTooltipProvider,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleGroup, Tooltip, type TooltipProps, TooltipProvider } from "effect/ui/kit"
import { BoldIcon as CossBoldIcon, ItalicIcon as CossItalicIcon } from "lucide-react"
import { describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Group, GroupSeparator } from "#ui/group"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"
import { TooltipContent, TooltipPopup, type TooltipPopupOptions, TooltipTrigger, tooltipDefaults } from "#ui/tooltip"
import { parity } from "../support/parity.tsx"

const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined }

// The trigger sits in the middle of a tall box, so the popup fits on every side.
const frame = "flex h-96 items-center justify-center"

// Base UI moves the positioner to a portal at the end of <body>. The kit shows it in the top layer, in place.
const scope = ["[data-slot=tooltip-trigger]", "[data-slot=tooltip-positioner]"]

interface Case {
  /** coss's `TooltipPopup` props. */
  readonly popup?: Record<string, unknown>
  /** The kit's placement props, beside `open` and `sideOffset`. */
  readonly props?: Partial<TooltipProps>
  readonly options?: TooltipPopupOptions<never>
  readonly element?: ((h: Html.H<never>) => NonNullable<TooltipPopupOptions<never>["element"]>) | undefined
  readonly text?: string
}

const openCase = (c: Case) =>
  parity({
    reference: (
      <div className={frame}>
        <CossTooltip open>
          <CossTooltipTrigger render={<CossButton variant="outline" />}>Hover me</CossTooltipTrigger>
          <CossTooltipPopup {...c.popup}>{c.text ?? "Helpful hint"}</CossTooltipPopup>
        </CossTooltip>
      </div>
    ),
    effect: (h) =>
      Tooltip(h, {
        props: { open: true, ...tooltipDefaults, ...c.props },
        onEmit: ignore,
        view: (tooltip) =>
          h.div.class(frame).children(
            Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me"),
            TooltipPopup(h, tooltip, { ...c.options, element: c.element?.(h) }).children(c.text ?? "Helpful hint")
          )
      }),
    scope
  })

const BoldIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "bold", [["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }]])
const ItalicIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "italic", [
    ["line", { x1: "19", x2: "10", y1: "4", y2: "4" }],
    ["line", { x1: "14", x2: "5", y1: "20", y2: "20" }],
    ["line", { x1: "15", x2: "9", y1: "4", y2: "20" }]
  ])

const HintMessage = UiSchema.TaggedEnum({ RequestedOpenHint: {}, RequestedCloseHint: {} })

// Opens for real: `data-instant` says how, which `open` as a prop can't.
const Hint = Html.component({
  name: "Hint",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: HintMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenHint: ($) => $.evolve({ open: true }),
    RequestedCloseHint: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Tooltip(h, {
      props: { open: model.open, ...tooltipDefaults },
      onEmit: {
        RequestedOpen: () => HintMessage.RequestedOpenHint(),
        RequestedClose: () => HintMessage.RequestedCloseHint()
      },
      view: (tooltip) =>
        h.div.class(frame).children(
          Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me"),
          TooltipPopup(h, tooltip).children("Helpful hint")
        )
    })
})

describe("tooltip", () => {
  it("closed: the trigger alone", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossTooltip>
            <CossTooltipTrigger render={<CossButton variant="outline" />}>Hover me</CossTooltipTrigger>
            <CossTooltipPopup>Helpful hint</CossTooltipPopup>
          </CossTooltip>
        </div>
      ),
      effect: (h) =>
        Tooltip(h, {
          props: { open: false, ...tooltipDefaults },
          onEmit: ignore,
          view: (tooltip) =>
            h.div.class(frame).children(
              Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me"),
              TooltipPopup(h, tooltip).children("Helpful hint")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a bare trigger, with a type of its own or without", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossTooltip>
            <CossTooltipTrigger>Hover me</CossTooltipTrigger>
            <CossTooltipPopup>Helpful hint</CossTooltipPopup>
          </CossTooltip>
          <CossTooltip>
            <CossTooltipTrigger type="submit">Save</CossTooltipTrigger>
            <CossTooltipPopup>Saves the form</CossTooltipPopup>
          </CossTooltip>
        </div>
      ),
      effect: (h) =>
        h.div.class(frame).children(
          Tooltip(h, {
            key: "bare",
            props: { open: false, ...tooltipDefaults },
            onEmit: ignore,
            view: (tooltip) => TooltipTrigger(h, tooltip).children("Hover me")
          }),
          Tooltip(h, {
            key: "submit",
            props: { open: false, ...tooltipDefaults },
            onEmit: ignore,
            view: (tooltip) => TooltipTrigger(h, tooltip).attr("type", "submit").children("Save")
          })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger[1]: id "(generated)" is (absent)",
        "div > tooltip-trigger[2]: id "(generated)" is (absent)",
      ]
    `)
  })

  it("open, on top by default", async () => {
    const result = await openCase({})
    expect(result.design).toEqual([])
    // The kit's positioner is a popover in the top layer, its `sideOffset` is padding inside it (so the popup is
    // held that far from its edge), and it snaps `left` and `top` to whole pixels.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: bottom, inset-block-end "628px" is "624px"",
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-inline-end, right "598.375px" is "597.75px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "598.375px" is "599px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-block-end, padding-bottom "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "41.625px 13px" is "41.625px 15px"",
        "div[2] > tooltip-positioner: box 598.38,146 83.25×26 is 599,146 83.25×30",
        "div[2] > tooltip-positioner > tooltip-popup: bottom, inset-block-end "0px" is "4px"",
        "div[2] > tooltip-positioner > tooltip-popup: box 598.38,146 83.25×26 is 599,146 83.25×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 599.38,147 81.25×24 is 600,147 81.25×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 607.38,151 65.25×16 is 608,151 65.25×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "146px auto auto 599px"",
        "div[2] > tooltip-positioner: style left "598.375px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-bottom (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "146px" is (absent)",
        "div[2] > tooltip-positioner > tooltip-popup: style bottom "0px" is "4px"",
      ]
    `)
  })

  it("bottom", async () => {
    const result = await openCase({ popup: { side: "bottom" }, props: { side: "bottom" } })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset, popover and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-block-start, top "212px" is "208px"",
        "div[2] > tooltip-positioner: inset-inline-end, right "598.375px" is "597.75px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "598.375px" is "599px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "41.625px 13px" is "41.625px 15px"",
        "div[2] > tooltip-positioner: box 598.38,212 83.25×26 is 599,208 83.25×30",
        "div[2] > tooltip-positioner > tooltip-popup: box 598.38,212 83.25×26 is 599,212 83.25×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 599.38,213 81.25×24 is 600,213 81.25×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 607.38,217 65.25×16 is 608,217 65.25×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "208px auto auto 599px"",
        "div[2] > tooltip-positioner: style left "598.375px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-top (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "212px" is (absent)",
      ]
    `)
  })

  it("left", async () => {
    const result = await openCase({ popup: { side: "left" }, props: { side: "left" } })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset, popover and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-inline-end, right "687.578px" is "683.75px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "509.172px" is "509px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-inline-end, padding-right "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "41.625px 13px" is "43.625px 13px"",
        "div[2] > tooltip-positioner: box 509.17,179 83.25×26 is 509,179 87.25×26",
        "div[2] > tooltip-positioner > tooltip-popup: inset-inline-end, right "0px" is "4px"",
        "div[2] > tooltip-positioner > tooltip-popup: box 509.17,179 83.25×26 is 509,179 83.25×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 510.17,180 81.25×24 is 510,180 81.25×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 518.17,184 65.25×16 is 518,184 65.25×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "179px auto auto 509px"",
        "div[2] > tooltip-positioner: style left "509.172px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-right (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "179px" is (absent)",
        "div[2] > tooltip-positioner > tooltip-popup: style right "0px" is "4px"",
      ]
    `)
  })

  it("right", async () => {
    const result = await openCase({ popup: { side: "right" }, props: { side: "right" } })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset, popover and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-inline-end, right "509.172px" is "508.75px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "687.578px" is "684px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-inline-start, padding-left "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "41.625px 13px" is "43.625px 13px"",
        "div[2] > tooltip-positioner: box 687.58,179 83.25×26 is 684,179 87.25×26",
        "div[2] > tooltip-positioner > tooltip-popup: box 687.58,179 83.25×26 is 688,179 83.25×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 688.58,180 81.25×24 is 689,180 81.25×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 696.58,184 65.25×16 is 697,184 65.25×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "179px auto auto 684px"",
        "div[2] > tooltip-positioner: style left "687.578px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-left (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "179px" is (absent)",
      ]
    `)
  })

  it("top, aligned to the start", async () => {
    const result = await openCase({ popup: { align: "start" }, props: { align: "start" } })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset and popover.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: bottom, inset-block-end "628px" is "624px"",
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-inline-end, right "600.328px" is "600.75px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "596.422px" is "596px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-block-end, padding-bottom "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "41.625px 13px" is "41.625px 15px"",
        "div[2] > tooltip-positioner: box 596.42,146 83.25×26 is 596,146 83.25×30",
        "div[2] > tooltip-positioner > tooltip-popup: bottom, inset-block-end "0px" is "4px"",
        "div[2] > tooltip-positioner > tooltip-popup: box 596.42,146 83.25×26 is 596,146 83.25×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 597.42,147 81.25×24 is 597,147 81.25×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 605.42,151 65.25×16 is 605,151 65.25×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "146px auto auto 596px"",
        "div[2] > tooltip-positioner: style left "596.422px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-bottom (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "146px" is (absent)",
        "div[2] > tooltip-positioner > tooltip-popup: style bottom "0px" is "4px"",
      ]
    `)
  })

  it("bottom, aligned to the end, with a larger offset", async () => {
    const result = await openCase({
      popup: { align: "end", side: "bottom", sideOffset: 8 },
      props: { align: "end", side: "bottom", sideOffset: 8 }
    })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset and popover.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-block-start, top "216px" is "208px"",
        "div[2] > tooltip-positioner: inset-inline-end, right "596.422px" is "595.75px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "600.328px" is "601px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-block-start, padding-top "0px" is "8px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "41.625px 13px" is "41.625px 17px"",
        "div[2] > tooltip-positioner: box 600.33,216 83.25×26 is 601,208 83.25×34",
        "div[2] > tooltip-positioner > tooltip-popup: box 600.33,216 83.25×26 is 601,216 83.25×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 601.33,217 81.25×24 is 602,217 81.25×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 609.33,221 65.25×16 is 610,221 65.25×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "208px auto auto 601px"",
        "div[2] > tooltip-positioner: style left "600.328px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-top (absent) is "8px"",
        "div[2] > tooltip-positioner: style top "216px" is (absent)",
      ]
    `)
  })

  it("right, aligned to the start", async () => {
    const result = await openCase({ popup: { align: "start", side: "right" }, props: { align: "start", side: "right" } })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset and popover.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-inline-end, right "509.172px" is "508.75px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "687.578px" is "684px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-inline-start, padding-left "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "41.625px 13px" is "43.625px 13px"",
        "div[2] > tooltip-positioner: box 687.58,176 83.25×26 is 684,176 87.25×26",
        "div[2] > tooltip-positioner > tooltip-popup: box 687.58,176 83.25×26 is 688,176 83.25×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 688.58,177 81.25×24 is 689,177 81.25×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 696.58,181 65.25×16 is 697,181 65.25×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "176px auto auto 684px"",
        "div[2] > tooltip-positioner: style left "687.578px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-left (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "176px" is (absent)",
      ]
    `)
  })

  it("a class on the popup, a long label", async () => {
    const result = await openCase({
      popup: { className: "max-w-40", side: "right" },
      props: { side: "right" },
      options: { class: "max-w-40" },
      text: "Share this page to your favourite social media"
    })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset, popover and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-inline-end, right "432.422px" is "432px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "687.578px" is "684px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-inline-start, padding-left "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "80px 21px" is "82px 21px"",
        "div[2] > tooltip-positioner: box 687.58,171 160×42 is 684,171 164×42",
        "div[2] > tooltip-positioner > tooltip-popup: box 687.58,171 160×42 is 688,171 160×42",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 688.58,172 158×40 is 689,172 158×40",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 696.58,176 142×32 is 697,176 142×32",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "171px auto auto 684px"",
        "div[2] > tooltip-positioner: style left "687.578px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-left (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "171px" is (absent)",
      ]
    `)
  })

  it("TooltipContent, a link as the trigger", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossTooltip open>
            <CossTooltipTrigger render={<a href="#docs" />}>Docs</CossTooltipTrigger>
            <CossTooltipContent>Read the docs</CossTooltipContent>
          </CossTooltip>
        </div>
      ),
      effect: (h) =>
        Tooltip(h, {
          props: { open: true, ...tooltipDefaults },
          onEmit: ignore,
          view: (tooltip) =>
            h.div.class(frame).children(
              TooltipTrigger(h, tooltip, { element: h.a.attr("href", "#docs") }).children("Docs"),
              TooltipContent(h, tooltip).children("Read the docs")
            )
        }),
      scope
    })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset, popover and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: bottom, inset-block-end "624px" is "620px"",
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-inline-end, right "590.5px" is "590px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "590.5px" is "591px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-block-end, padding-bottom "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "49.5px 13px" is "49.5px 15px"",
        "div[2] > tooltip-positioner: box 590.5,150 99×26 is 591,150 99×30",
        "div[2] > tooltip-positioner > tooltip-popup: bottom, inset-block-end "0px" is "4px"",
        "div[2] > tooltip-positioner > tooltip-popup: box 590.5,150 99×26 is 591,150 99×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 591.5,151 97×24 is 592,151 97×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 599.5,155 81×16 is 600,155 81×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "150px auto auto 591px"",
        "div[2] > tooltip-positioner: style left "590.5px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-bottom (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "150px" is (absent)",
        "div[2] > tooltip-positioner > tooltip-popup: style bottom "0px" is "4px"",
      ]
    `)
  })

  it("kept mounted while closed", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossTooltip>
            <CossTooltipTrigger render={<CossButton variant="outline" />}>Hover me</CossTooltipTrigger>
            <CossTooltipPopup portalProps={{ keepMounted: true }}>Helpful hint</CossTooltipPopup>
          </CossTooltip>
        </div>
      ),
      effect: (h) =>
        Tooltip(h, {
          props: { open: false, ...tooltipDefaults },
          onEmit: ignore,
          view: (tooltip) =>
            h.div.class(frame).children(
              Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me"),
              TooltipPopup(h, tooltip, { portalProps: { keepMounted: true } }).children("Helpful hint")
            )
        }),
      scope
    })
    expect(result.design).toEqual([])
    // Both hide it: Base UI parks a closed positioner, transparent, at the corner, the kit's closed popover has no box.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-block-start, inset-inline-start, left, top "0px" is "auto"",
        "div[2] > tooltip-positioner: opacity "0" is "1"",
        "div[2] > tooltip-positioner: position "fixed" is "absolute"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "auto"",
        "div[2] > tooltip-positioner: style left "0px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style opacity "0" is (absent)",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style position "fixed" is "absolute"",
        "div[2] > tooltip-positioner: style top "0px" is (absent)",
      ]
    `)
  })

  it("grouped by a provider, on toggle group items", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossTooltipProvider>
            <CossToggleGroup defaultValue={["bold"]} multiple>
              <CossTooltip open>
                <CossTooltipTrigger render={<CossToggleGroupItem aria-label="Toggle bold" value="bold" />}>
                  <CossBoldIcon />
                </CossTooltipTrigger>
                <CossTooltipPopup>Bold</CossTooltipPopup>
              </CossTooltip>
              <CossTooltip>
                <CossTooltipTrigger render={<CossToggleGroupItem aria-label="Toggle italic" value="italic" />}>
                  <CossItalicIcon />
                </CossTooltipTrigger>
                <CossTooltipPopup>Italic</CossTooltipPopup>
              </CossTooltip>
            </CossToggleGroup>
          </CossTooltipProvider>
        </div>
      ),
      effect: (h) =>
        h.div.class(frame).children(
          TooltipProvider(h, {
            props: {},
            view: () =>
              ToggleGroup(h, {
                props: { value: ["bold"], multiple: true, items: [{ value: "bold" }, { value: "italic" }] },
                onEmit: () => undefined,
                view: (toggleGroup) =>
                  ToggleGroupRoot(h, toggleGroup).children(
                    ([["bold", "Toggle bold", BoldIcon, "Bold"], ["italic", "Toggle italic", ItalicIcon, "Italic"]] as const)
                      .map(([value, label, icon, text]) =>
                        Tooltip(h, {
                          key: value,
                          props: { open: value === "bold", ...tooltipDefaults },
                          onEmit: ignore,
                          view: (tooltip) =>
                            // Out of the layout, so the items stay the group's flex items.
                            h.div.style({ display: "contents" }).children(
                              ToggleGroupItem(h, toggleGroup, { value, element: TooltipTrigger(h, tooltip) })
                                .attr("aria-label", label)
                                .children(icon(h)),
                              TooltipPopup(h, tooltip).children(text)
                            )
                        })
                      )
                  )
              })
          })
        ),
      // An Effect view returns one node, so each tooltip's trigger and popup share a wrapper.
      unwrap: { effect: ["[data-slot=toggle-group] > div"] },
      // Placement is compared in the cases above.
      remove: { reference: ["[data-base-ui-portal]"], effect: ["[data-slot=tooltip-positioner]"] }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <div> (removed by "[data-base-ui-portal]")",
        "effect only: <div data-slot="tooltip-positioner" data-open data-side="top" data-align="center" role="presentation" popover="manual"> (removed by "[data-slot=tooltip-positioner]")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=toggle-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=toggle-group] > div")",
        "div > toggle-group > tooltip-trigger[1]: id "(generated)" is (absent)",
        "div > toggle-group > tooltip-trigger[2]: id "(generated)" is (absent)",
      ]
    `)
  })

  it("one popup for several triggers, on the side", async () => {
    const shares = [
      ["link", "Copy link", "Copy shareable link"],
      ["email", "Share via email", "Share via email"]
    ] as const
    const handle = CossTooltipCreateHandle<string>()
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossTooltipProvider>
            <CossGroup aria-label="Share options" orientation="vertical">
              <CossTooltipTrigger
                handle={handle}
                id="link"
                payload="Copy shareable link"
                render={<CossButton aria-label="Copy link" size="icon" variant="outline" />}
              >
                L
              </CossTooltipTrigger>
              <CossGroupSeparator orientation="horizontal" />
              <CossTooltipTrigger
                handle={handle}
                id="email"
                payload="Share via email"
                render={<CossButton aria-label="Share via email" size="icon" variant="outline" />}
              >
                E
              </CossTooltipTrigger>
            </CossGroup>
            <CossTooltip handle={handle} open triggerId="email">
              {({ payload }) => (
                <CossTooltipPopup className="max-w-40" side="right">
                  {payload}
                </CossTooltipPopup>
              )}
            </CossTooltip>
          </CossTooltipProvider>
        </div>
      ),
      effect: (h) =>
        h.div.class(frame).children(
          Tooltip(h, {
            props: { open: true, triggerId: "email", side: "right", ...tooltipDefaults },
            onEmit: ignore,
            view: (tooltip) =>
              // Out of the layout, so the group stays the frame's flex item.
              h.div.style({ display: "contents" }).children(
                Group(h, { orientation: "vertical" }).attr("aria-label", "Share options").children(
                  Button(h, {
                    element: TooltipTrigger(h, tooltip, { element: h.button.id("link") }),
                    size: "icon",
                    variant: "outline"
                  }).attr("aria-label", "Copy link").children("L"),
                  GroupSeparator(h, { props: { orientation: "horizontal" } }),
                  Button(h, {
                    element: TooltipTrigger(h, tooltip, { element: h.button.id("email") }),
                    size: "icon",
                    variant: "outline"
                  }).attr("aria-label", "Share via email").children("E")
                ),
                TooltipPopup(h, tooltip, { class: "max-w-40" }).children(
                  shares.find(([id]) => id === tooltip.triggerId)?.[2] ?? ""
                )
              )
          })
        ),
      scope: ["[data-slot=group]", "[data-slot=tooltip-positioner]"]
    })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset, popover and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: bottom, inset-block-end "578.5px" is "578px"",
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-block-start, top "195.5px" is "196px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "660px" is "656px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-inline-start, padding-left "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "51.6719px 13px" is "53.6719px 13px"",
        "div[2] > tooltip-positioner: box 660,195.5 103.34×26 is 656,196 107.34×26",
        "div[2] > tooltip-positioner > tooltip-popup: box 660,195.5 103.34×26 is 660,196 103.34×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 661,196.5 101.34×24 is 661,197 101.34×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 669,200.5 85.34×16 is 669,201 85.34×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "196px auto auto 656px"",
        "div[2] > tooltip-positioner: style left "660px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-left (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "195.5px" is (absent)",
      ]
    `)
  })

  it("opened by keyboard focus, which skips the transitions", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossTooltip>
            <CossTooltipTrigger render={<CossButton variant="outline" />}>Hover me</CossTooltipTrigger>
            <CossTooltipPopup>Helpful hint</CossTooltipPopup>
          </CossTooltip>
        </div>
      ),
      effect: (h) => Hint(h, {}),
      interact: async (body) => {
        await userEvent.keyboard("{Tab}")
        // React renders once this returns, so only the kit's side, which marks its trigger, can be waited for.
        if (body.querySelector("[data-tooltip-trigger]") === null) return
        await vi.waitFor(() => {
          expect(body.querySelector("[data-slot=tooltip-popup]")!.hasAttribute("data-starting-style")).toBe(false)
        })
      },
      scope
    })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset, popover and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: bottom, inset-block-end "628px" is "624px"",
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: inset-inline-end, right "598.375px" is "597.75px"",
        "div[2] > tooltip-positioner: inset-inline-start, left "598.375px" is "599px"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-block-end, padding-bottom "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "41.625px 13px" is "41.625px 15px"",
        "div[2] > tooltip-positioner: box 598.38,146 83.25×26 is 599,146 83.25×30",
        "div[2] > tooltip-positioner > tooltip-popup: bottom, inset-block-end "0px" is "4px"",
        "div[2] > tooltip-positioner > tooltip-popup: box 598.38,146 83.25×26 is 599,146 83.25×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 599.38,147 81.25×24 is 600,147 81.25×24",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 607.38,151 65.25×16 is 608,151 65.25×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "146px auto auto 599px"",
        "div[2] > tooltip-positioner: style left "598.375px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-bottom (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "146px" is (absent)",
        "div[2] > tooltip-positioner > tooltip-popup: style bottom "0px" is "4px"",
      ]
    `)
  })

  it("the popup's own attributes and style", async () => {
    const result = await openCase({
      popup: { "aria-label": "Hint", id: "hint", style: { maxWidth: "5rem" } },
      element: (h) => h.div.attrs({ "aria-label": "Hint", id: "hint" }).style({ maxWidth: "5rem" })
    })
    expect(result.design).toEqual([])
    // As "open, on top by default": the kit's padding offset, popover and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner: bottom, inset-block-end "628px" is "624px"",
        "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > tooltip-positioner: overlay "none" is "auto"",
        "div[2] > tooltip-positioner: padding-block-end, padding-bottom "0px" is "4px"",
        "div[2] > tooltip-positioner: perspective-origin, transform-origin "40px 21px" is "40px 23px"",
        "div[2] > tooltip-positioner: box 600,130 80×42 is 600,130 80×46",
        "div[2] > tooltip-positioner > tooltip-popup: bottom, inset-block-end "0px" is "4px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
        "div[2] > tooltip-positioner: popover (absent) is "manual"",
        "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
        "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > tooltip-positioner: style inset (absent) is "130px auto auto 600px"",
        "div[2] > tooltip-positioner: style left "600px" is (absent)",
        "div[2] > tooltip-positioner: style margin (absent) is "0px"",
        "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
        "div[2] > tooltip-positioner: style padding-bottom (absent) is "4px"",
        "div[2] > tooltip-positioner: style top "130px" is (absent)",
        "div[2] > tooltip-positioner > tooltip-popup: style bottom "0px" is "4px"",
      ]
    `)
  })

  it("in styled text, whose styles stop at the popup", async () => {
    const styled =
      `${frame} text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums`
    const text = "Share this page to your favourite social media"
    const result = await parity({
      reference: (
        <div className={styled}>
          <CossTooltip open>
            <CossTooltipTrigger render={<CossButton variant="outline" />}>Hover me</CossTooltipTrigger>
            <CossTooltipPopup className="w-40" side="bottom">{text}</CossTooltipPopup>
          </CossTooltip>
        </div>
      ),
      effect: (h) =>
        Tooltip(h, {
          props: { open: true, side: "bottom", ...tooltipDefaults },
          onEmit: ignore,
          view: (tooltip) =>
            h.div.class(styled).children(
              Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me"),
              TooltipPopup(h, tooltip, { class: "w-40" }).children(text)
            )
        }),
      scope: ["[data-slot=tooltip-trigger]", "[data-slot=tooltip-popup]"]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > tooltip-trigger: id "(generated)" is (absent)",
      ]
    `)
  })
})
