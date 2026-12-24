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
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Group, GroupSeparator, groupVariants } from "#ui/group"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"
import { TooltipContent, TooltipPopup, type TooltipPopupOptions, TooltipTrigger, tooltipDefaults } from "#ui/tooltip"
import { parity } from "../support/parity.tsx"

const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined }

// The trigger sits in the middle of a tall box, so the popup fits on every side.
const frame = "flex h-96 items-center justify-center"

// The theme names its fonts by variables an app sets on <html>. Without them, `font-mono` changes nothing.
const root = document.documentElement
beforeEach(() => {
  root.style.setProperty("--font-sans", "Arial, sans-serif")
  root.style.setProperty("--font-mono", "Courier New, monospace")
})
afterEach(() => {
  root.removeAttribute("style")
  root.classList.remove("dark")
})

interface Case {
  readonly frame?: string
  /** coss's `TooltipPopup` props. */
  readonly popup?: Record<string, unknown>
  /** The kit's placement props, beside `open` and `sideOffset`. */
  readonly props?: Partial<TooltipProps>
  readonly options?: TooltipPopupOptions<never>
  readonly element?: ((h: Html.H<never>) => NonNullable<TooltipPopupOptions<never>["element"]>) | undefined
  readonly text?: string
  readonly interact?: (body: HTMLElement) => Promise<void>
}

const openCase = (c: Case) =>
  parity({
    reference: (
      <div className={c.frame ?? frame}>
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
          h.div.class(c.frame ?? frame).children(
            Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me"),
            TooltipPopup(h, tooltip, { ...c.options, element: c.element?.(h) }).children(c.text ?? "Helpful hint")
          )
      }),
    interact: c.interact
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

// The styles of the text around a trigger, all of them inherited, in a table cell.
const cell = "h-96 text-center font-mono text-xs uppercase italic whitespace-nowrap"
const longText = "Share this page to your favourite social media"

const inCell = () =>
  parity({
    reference: (
      <div className="bg-background text-foreground">
        <table className="w-full">
          <tbody>
            <tr>
              <td className={cell}>
                <CossTooltip open>
                  <CossTooltipTrigger render={<CossButton variant="outline" />}>Hover me</CossTooltipTrigger>
                  <CossTooltipPopup className="w-40">{longText}</CossTooltipPopup>
                </CossTooltip>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    ),
    effect: (h) =>
      Tooltip(h, {
        props: { open: true, ...tooltipDefaults },
        onEmit: ignore,
        view: (tooltip) =>
          h.div.class("bg-background text-foreground").children(
            h.table.class("w-full").children(
              h.tbody(
                h.tr(
                  h.td.class(cell).children(
                    Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me"),
                    TooltipPopup(h, tooltip, { class: "w-40" }).children(longText)
                  )
                )
              )
            )
          )
      })
  })

// What the pinned lines of an open tooltip come from. The kit places it on whole pixels. The kit's tooltip has no
// viewport part, so the popup has no size variables and no size to animate, and is never lifted out of the flow.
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a bare trigger, with a class", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossTooltip>
            <CossTooltipTrigger className="underline">Hover me</CossTooltipTrigger>
            <CossTooltipPopup>Helpful hint</CossTooltipPopup>
          </CossTooltip>
        </div>
      ),
      effect: (h) =>
        Tooltip(h, {
          props: { open: false, ...tooltipDefaults },
          onEmit: ignore,
          view: (tooltip) =>
            h.div.class(frame).children(TooltipTrigger(h, tooltip, { class: "underline" }).children("Hover me"))
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, on top by default", async () => {
    const result = await openCase({})
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "78.0469px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --transform-origin "39.00000000000003px calc(100% + 4px)" is "39px calc(100% + 4px)"",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 600.97,146 78.05×26 is 601,146 78.05×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 601.97,147 76.05×24 is 602,147 76.05×24",
      ]
    `)
  })

  it("bottom", async () => {
    const result = await openCase({ popup: { side: "bottom" }, props: { side: "bottom" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "78.0469px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --transform-origin "39.00000000000003px -4px" is "39px -4px"",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 600.97,212 78.05×26 is 601,212 78.05×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 601.97,213 76.05×24 is 602,213 76.05×24",
      ]
    `)
  })

  it("left", async () => {
    const result = await openCase({ popup: { side: "left" }, props: { side: "left" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "78.0469px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 515.61,179 78.05×26 is 516,179 78.05×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 516.61,180 76.05×24 is 517,180 76.05×24",
      ]
    `)
  })

  it("right", async () => {
    const result = await openCase({ popup: { side: "right" }, props: { side: "right" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "78.0469px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 686.34,179 78.05×26 is 686,179 78.05×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 687.34,180 76.05×24 is 687,180 76.05×24",
      ]
    `)
  })

  it("top, aligned to the start", async () => {
    const result = await openCase({ popup: { align: "start" }, props: { align: "start" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "78.0469px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 597.66,146 78.05×26 is 598,146 78.05×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 598.66,147 76.05×24 is 599,147 76.05×24",
      ]
    `)
  })

  it("bottom, aligned to the end, with a larger offset", async () => {
    const result = await openCase({
      popup: { align: "end", side: "bottom", sideOffset: 8 },
      props: { align: "end", side: "bottom", sideOffset: 8 }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "78.0469px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 604.3,216 78.05×26 is 604,216 78.05×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 605.3,217 76.05×24 is 605,217 76.05×24",
      ]
    `)
  })

  it("a class on the popup, a long label", async () => {
    const result = await openCase({
      popup: { className: "max-w-40", side: "right" },
      props: { side: "right" },
      options: { class: "max-w-40" },
      text: longText
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "160px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "42px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 686.34,171 160×42 is 686,171 160×42",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 687.34,172 158×40 is 687,172 158×40",
      ]
    `)
  })

  it("a label wider than the page, which keeps its distance to the edges", async () => {
    const result = await openCase({ text: `${longText}, `.repeat(8) })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: inset-block-start, top "-16px" is "0px"",
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "2015.77px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
      ]
    `)
  })

  it("the popup's own attributes and style", async () => {
    const result = await openCase({
      popup: { id: "hint", style: { maxWidth: "4rem" } },
      element: (h) => h.div.id("hint").style({ maxWidth: "4rem" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "64px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "42px" is undefined",
      ]
    `)
  })

  it("in the dark", async () => {
    root.classList.add("dark")
    const result = await openCase({ frame: `${frame} bg-background text-foreground` })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "78.0469px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --transform-origin "39.00000000000003px calc(100% + 4px)" is "39px calc(100% + 4px)"",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 600.97,146 78.05×26 is 601,146 78.05×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 601.97,147 76.05×24 is 602,147 76.05×24",
      ]
    `)
  })

  it("with the trigger hovered", async () => {
    const result = await openCase({
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=tooltip-trigger]")!)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "78.0469px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --transform-origin "39.00000000000003px calc(100% + 4px)" is "39px calc(100% + 4px)"",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 600.97,146 78.05×26 is 601,146 78.05×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 601.97,147 76.05×24 is 602,147 76.05×24",
      ]
    `)
  })

  it("opened by keyboard focus", async () => {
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
      interact: () => userEvent.keyboard("{Tab}")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "78.0469px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --transform-origin "39.00000000000003px calc(100% + 4px)" is "39px calc(100% + 4px)"",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 600.97,146 78.05×26 is 601,146 78.05×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: transition-property "none" is "all"",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 601.97,147 76.05×24 is 602,147 76.05×24",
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
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: inline-size, width "95.375px" is "95.3906px"",
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "95.3906px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup::before: inline-size, width "93.375px" is "93.3906px"",
        "div[2] > tooltip-positioner > tooltip-popup::before: transform-origin "46.6875px 12px" is "46.6953px 12px"",
        "div[2] > tooltip-positioner > tooltip-popup: box 592.3,150 95.38×26 is 592,150 95.39×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: inline-size, width "93.375px" is "93.3906px"",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: transform-origin "46.6875px 12px" is "46.6953px 12px"",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 593.3,151 93.38×24 is 593,151 93.39×24",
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
                            h.div.class("contents").children(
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
        )
    })
    expect(result.pixels).toEqual([])
    // The closed tooltip's popup is in the page too, so the two sides have another number of them and only the
    // group and its items pair.
    expect(result.rendered).toEqual([])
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
        Tooltip(h, {
          props: { open: true, triggerId: "email", side: "right", ...tooltipDefaults },
          onEmit: ignore,
          view: (tooltip) =>
            h.div.class(frame).children(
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
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "100.719px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: box 660,195.5 100.72×26 is 660,196 100.72×26",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 661,196.5 98.72×24 is 661,197 98.72×24",
      ]
    `)
  })

  it("closed, beside the controls of a container that joins them", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossGroup>
            <CossButton variant="outline">Copy</CossButton>
            <CossTooltip>
              <CossTooltipTrigger render={<CossButton variant="outline" />}>Share</CossTooltipTrigger>
              <CossTooltipPopup>Helpful hint</CossTooltipPopup>
            </CossTooltip>
          </CossGroup>
        </div>
      ),
      effect: (h) =>
        h.div.class(frame).children(
          Tooltip(h, {
            props: { open: false, ...tooltipDefaults },
            onEmit: ignore,
            view: (tooltip) =>
              h.div.class(groupVariants()).children(
                Button(h, { variant: "outline" }).children("Copy"),
                Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Share"),
                TooltipPopup(h, tooltip).children("Helpful hint")
              )
          })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in a table cell with text styles of its own, which stop at the popup", async () => {
    const result = await inCell()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: border-collapse "separate" is "collapse"",
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: -webkit-border-horizontal-spacing, -webkit-border-vertical-spacing "0px" is "2px"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "160px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "42px" is undefined",
      ]
    `)
  })

  it("in a table cell with text styles of its own, in the dark", async () => {
    root.classList.add("dark")
    const result = await inCell()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup: border-collapse "separate" is "collapse"",
        "div[2] > tooltip-positioner > tooltip-popup: position "absolute" is "relative"",
        "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
        "div[2] > tooltip-positioner > tooltip-popup: -webkit-border-horizontal-spacing, -webkit-border-vertical-spacing "0px" is "2px"",
        "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "160px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "42px" is undefined",
      ]
    `)
  })
})
