import { Button as CossButton } from "@coss/ui/components/button"
import {
  HoverCard as CossHoverCard,
  HoverCardContent as CossHoverCardContent,
  HoverCardTrigger as CossHoverCardTrigger,
  PreviewCard as CossPreviewCard,
  PreviewCardPopup as CossPreviewCardPopup,
  PreviewCardTrigger as CossPreviewCardTrigger
} from "@coss/ui/components/preview-card"
import type { Html } from "effect/ui/html"
import { PreviewCard, type PreviewCardProps } from "effect/ui/kit"
import { CornerUpLeftIcon as CossCornerUpLeftIcon, StarIcon as CossStarIcon } from "lucide-react"
import { describe, expect, it } from "vitest"
import { Icon } from "#lib/icons"
import { buttonVariants } from "#ui/button"
import { HoverCardContent, HoverCardTrigger, PreviewCardPopup, PreviewCardTrigger, previewCardDefaults } from "#ui/preview-card"
import { parity } from "../support/parity.tsx"

const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }

// The trigger sits in the middle of a tall box, so the card fits below it, the only side coss places it on.
const frame = "flex h-[30rem] items-center justify-center"

// Base UI moves the positioner to a portal at the end of <body>. The kit's portal is a popover in place.
const scope = ["[data-slot=preview-card-trigger]", "[data-slot=preview-card-positioner]"]

const StarIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "star", [["path", {
    d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
  }]], { class: "size-3" })
const CornerUpLeftIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "corner-up-left", [["path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" }], ["path", { d: "M9 14 4 9l5-5" }]], {
    class: "size-3"
  })

interface Case {
  /** coss's `PreviewCardPopup` props. */
  readonly popup?: Record<string, unknown>
  /** The kit's placement props, beside `open` and `sideOffset`. */
  readonly props?: Partial<PreviewCardProps>
  readonly class?: string
}

// A link with a short preview. The trigger has an id, so the card knows which link it is open for.
const openCase = (c: Case) =>
  parity({
    reference: (
      <div className={frame}>
        <CossPreviewCard open>
          <CossPreviewCardTrigger href="#typography" id="typography">typography</CossPreviewCardTrigger>
          <CossPreviewCardPopup {...c.popup}>Typography is the art of arranging type.</CossPreviewCardPopup>
        </CossPreviewCard>
      </div>
    ),
    effect: (h) =>
      PreviewCard(h, {
        props: { open: true, triggerId: "typography", ...previewCardDefaults, ...c.props },
        onEmit: ignore,
        view: (previewCard) =>
          h.div.class(frame).children(
            PreviewCardTrigger(h, previewCard, { element: h.a.attrs({ href: "#typography", id: "typography" }) })
              .children("typography"),
            PreviewCardPopup(h, previewCard, { class: c.class })?.children("Typography is the art of arranging type.")
          )
      }),
    scope
  })

describe("preview-card", () => {
  it("closed: the link alone", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPreviewCard>
            <CossPreviewCardTrigger href="#typography">typography</CossPreviewCardTrigger>
            <CossPreviewCardPopup>Typography is the art of arranging type.</CossPreviewCardPopup>
          </CossPreviewCard>
        </div>
      ),
      effect: (h) =>
        PreviewCard(h, {
          props: { open: false, ...previewCardDefaults },
          onEmit: ignore,
          view: (previewCard) =>
            h.div.class(frame).children(
              PreviewCardTrigger(h, previewCard, { element: h.a.attr("href", "#typography") }).children("typography"),
              PreviewCardPopup(h, previewCard)?.children("Typography is the art of arranging type.")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("open, below by default", async () => {
    const result = await openCase({})
    expect(result.design).toEqual([])
    // The kit's `sideOffset` is padding inside the positioner, which it places with `left` and `top` on whole
    // pixels where Base UI uses a `transform`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "74px" is "78px"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "726px" is "-330px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "252px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "1024px" is "-768px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "512px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "128px 37px" is "128px 39px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 512, 256)" is "none"",
        "div[2] > preview-card-positioner: box 512,256 256×74 is 512,252 256×78",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: id (absent) is "(generated)"",
        "div[2] > preview-card-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > preview-card-positioner: style inset (absent) is "252px auto auto 512px"",
        "div[2] > preview-card-positioner: style left "0px" is (absent)",
        "div[2] > preview-card-positioner: style margin (absent) is "0px"",
        "div[2] > preview-card-positioner: style padding-top (absent) is "4px"",
        "div[2] > preview-card-positioner: style top "0px" is (absent)",
        "div[2] > preview-card-positioner: style transform "translate(512px, 256px)" is (absent)",
        "div[2] > preview-card-positioner: style width (absent) is "max-content"",
        "div[2] > preview-card-positioner > preview-card-content: id (absent) is "(generated)"",
      ]
    `)
  })

  it("aligned to the start", async () => {
    const result = await openCase({ popup: { align: "start" }, props: { align: "start" } })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and `left` and `top` placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "74px" is "78px"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "726px" is "-330px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "252px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "1024px" is "-855px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "599px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "128px 37px" is "128px 39px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 599, 256)" is "none"",
        "div[2] > preview-card-positioner: box 599,256 256×74 is 599,252 256×78",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: id (absent) is "(generated)"",
        "div[2] > preview-card-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > preview-card-positioner: style inset (absent) is "252px auto auto 599px"",
        "div[2] > preview-card-positioner: style left "0px" is (absent)",
        "div[2] > preview-card-positioner: style margin (absent) is "0px"",
        "div[2] > preview-card-positioner: style padding-top (absent) is "4px"",
        "div[2] > preview-card-positioner: style top "0px" is (absent)",
        "div[2] > preview-card-positioner: style transform "translate(599px, 256px)" is (absent)",
        "div[2] > preview-card-positioner: style width (absent) is "max-content"",
        "div[2] > preview-card-positioner > preview-card-content: id (absent) is "(generated)"",
      ]
    `)
  })

  it("aligned to the end, with a larger offset and a class", async () => {
    const result = await openCase({
      class: "w-80",
      popup: { align: "end", className: "w-80", sideOffset: 8 },
      props: { align: "end", sideOffset: 8 }
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and `left` and `top` placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "54px" is "62px"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "746px" is "-314px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "252px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "960px" is "-681px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "361px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "8px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "160px 27px" is "160px 31px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 361, 260)" is "none"",
        "div[2] > preview-card-positioner: box 361,260 320×54 is 361,252 320×62",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: id (absent) is "(generated)"",
        "div[2] > preview-card-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > preview-card-positioner: style inset (absent) is "252px auto auto 361px"",
        "div[2] > preview-card-positioner: style left "0px" is (absent)",
        "div[2] > preview-card-positioner: style margin (absent) is "0px"",
        "div[2] > preview-card-positioner: style padding-top (absent) is "8px"",
        "div[2] > preview-card-positioner: style top "0px" is (absent)",
        "div[2] > preview-card-positioner: style transform "translate(361px, 260px)" is (absent)",
        "div[2] > preview-card-positioner: style width (absent) is "max-content"",
        "div[2] > preview-card-positioner > preview-card-content: id (absent) is "(generated)"",
      ]
    `)
  })

  it("a repository card on a ghost button", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPreviewCard open>
            <CossPreviewCardTrigger id="repo" render={<CossButton variant="ghost" />}>coss.com/ui</CossPreviewCardTrigger>
            <CossPreviewCardPopup>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h4 className="font-medium text-sm">coss.com/ui</h4>
                  <p className="text-muted-foreground text-sm">
                    Beautifully designed components that you can copy and paste into your apps.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-muted-foreground text-xs">
                  <div className="flex items-center gap-1">
                    <span aria-hidden="true" className="size-2 rounded-full bg-blue-500" />
                    <span>TypeScript</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CossStarIcon className="size-3" />
                    <span>58.2k</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CossCornerUpLeftIcon className="size-3" />
                    <span>5.1k</span>
                  </div>
                </div>
              </div>
            </CossPreviewCardPopup>
          </CossPreviewCard>
        </div>
      ),
      effect: (h) =>
        PreviewCard(h, {
          props: { open: true, triggerId: "repo", ...previewCardDefaults },
          onEmit: ignore,
          view: (previewCard) =>
            h.div.class(frame).children(
              // The kit's trigger is a link: it takes the ghost button's look.
              PreviewCardTrigger(h, previewCard, {
                element: h.a.class(buttonVariants({ variant: "ghost" })).id("repo")
              }).children("coss.com/ui"),
              PreviewCardPopup(h, previewCard)?.children(
                h.div.class("flex flex-col gap-4").children(
                  h.div.class("flex flex-col gap-1").children(
                    h.h4.class("font-medium text-sm").children("coss.com/ui"),
                    h.p.class("text-muted-foreground text-sm").children(
                      "Beautifully designed components that you can copy and paste into your apps."
                    )
                  ),
                  h.div.class("flex items-center gap-4 text-muted-foreground text-xs").children(
                    h.div.class("flex items-center gap-1").children(
                      h.span.class("size-2 rounded-full bg-blue-500").attr("aria-hidden", "true"),
                      h.span("TypeScript")
                    ),
                    h.div.class("flex items-center gap-1").children(StarIcon(h), h.span("58.2k")),
                    h.div.class("flex items-center gap-1").children(CornerUpLeftIcon(h), h.span("5.1k"))
                  )
                )
              )
            )
        }),
      scope
    })
    expect(result.design).toEqual([])
    // A `<button>` against the kit's `<a>`, and as "open, below by default": the kit's padding offset and
    // `left` and `top` placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > preview-card-trigger: appearance "button" is "none"",
        "div > preview-card-trigger: text-align "center" is "start"",
        "div[2] > preview-card-positioner: block-size, height "150px" is "154px"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "650px" is "-410px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "256px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "1024px" is "-768px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "512px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "128px 75px" is "128px 77px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 512, 260)" is "none"",
        "div[2] > preview-card-positioner: box 512,260 256×150 is 512,256 256×154",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > preview-card-trigger: tag <button> is <a>",
        "div > preview-card-trigger: type "button" is (absent)",
        "div[2] > preview-card-positioner: id (absent) is "(generated)"",
        "div[2] > preview-card-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > preview-card-positioner: style inset (absent) is "256px auto auto 512px"",
        "div[2] > preview-card-positioner: style left "0px" is (absent)",
        "div[2] > preview-card-positioner: style margin (absent) is "0px"",
        "div[2] > preview-card-positioner: style padding-top (absent) is "4px"",
        "div[2] > preview-card-positioner: style top "0px" is (absent)",
        "div[2] > preview-card-positioner: style transform "translate(512px, 260px)" is (absent)",
        "div[2] > preview-card-positioner: style width (absent) is "max-content"",
        "div[2] > preview-card-positioner > preview-card-content: id (absent) is "(generated)"",
      ]
    `)
  })

  it("HoverCard, HoverCardTrigger and HoverCardContent", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossHoverCard open>
            <CossHoverCardTrigger href="#docs" id="docs">docs</CossHoverCardTrigger>
            <CossHoverCardContent className="w-48">Read the docs</CossHoverCardContent>
          </CossHoverCard>
        </div>
      ),
      effect: (h) =>
        PreviewCard(h, {
          props: { open: true, triggerId: "docs", ...previewCardDefaults },
          onEmit: ignore,
          view: (previewCard) =>
            h.div.class(frame).children(
              HoverCardTrigger(h, previewCard, { element: h.a.attrs({ href: "#docs", id: "docs" }) }).children("docs"),
              HoverCardContent(h, previewCard, { class: "w-48" })?.children("Read the docs")
            )
        }),
      scope
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and `left` and `top` placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "54px" is "58px"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "746px" is "-310px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "252px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "1088px" is "-736px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "544px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "96px 27px" is "96px 29px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 544, 256)" is "none"",
        "div[2] > preview-card-positioner: box 544,256 192×54 is 544,252 192×58",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: id (absent) is "(generated)"",
        "div[2] > preview-card-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > preview-card-positioner: style inset (absent) is "252px auto auto 544px"",
        "div[2] > preview-card-positioner: style left "0px" is (absent)",
        "div[2] > preview-card-positioner: style margin (absent) is "0px"",
        "div[2] > preview-card-positioner: style padding-top (absent) is "4px"",
        "div[2] > preview-card-positioner: style top "0px" is (absent)",
        "div[2] > preview-card-positioner: style transform "translate(544px, 256px)" is (absent)",
        "div[2] > preview-card-positioner: style width (absent) is "max-content"",
        "div[2] > preview-card-positioner > preview-card-content: id (absent) is "(generated)"",
      ]
    `)
  })

  it("kept mounted while closed, with attributes and a style of its own", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPreviewCard>
            <CossPreviewCardTrigger href="#typography" id="typography">typography</CossPreviewCardTrigger>
            <CossPreviewCardPopup aria-label="Preview" portalProps={{ keepMounted: true }} style={{ maxWidth: "10rem" }}>
              Typography is the art of arranging type.
            </CossPreviewCardPopup>
          </CossPreviewCard>
        </div>
      ),
      effect: (h) =>
        PreviewCard(h, {
          props: { open: false, keepMounted: true, ...previewCardDefaults },
          onEmit: ignore,
          view: (previewCard) =>
            h.div.class(frame).children(
              PreviewCardTrigger(h, previewCard, { element: h.a.attrs({ href: "#typography", id: "typography" }) })
                .children("typography"),
              PreviewCardPopup(h, previewCard, {
                element: h.div.attr("aria-label", "Preview").style({ maxWidth: "10rem" })
              })?.children("Typography is the art of arranging type.")
            )
        }),
      scope
    })
    expect(result.design).toEqual([])
    // Both hide it: Base UI parks a closed positioner, transparent, at the corner, and
    // the closed portal of the kit has no box.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: inline-size, width "auto" is "max-content"",
        "div[2] > preview-card-positioner: inset-block-start, inset-inline-start, left, top "0px" is "auto"",
        "div[2] > preview-card-positioner: opacity "0" is "1"",
        "div[2] > preview-card-positioner: position "fixed" is "absolute"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: id (absent) is "(generated)"",
        "div[2] > preview-card-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > preview-card-positioner: style inset (absent) is "auto"",
        "div[2] > preview-card-positioner: style left "0px" is (absent)",
        "div[2] > preview-card-positioner: style margin (absent) is "0px"",
        "div[2] > preview-card-positioner: style opacity "0" is (absent)",
        "div[2] > preview-card-positioner: style position "fixed" is "absolute"",
        "div[2] > preview-card-positioner: style top "0px" is (absent)",
        "div[2] > preview-card-positioner: style width (absent) is "max-content"",
        "div[2] > preview-card-positioner > preview-card-content: id (absent) is "(generated)"",
      ]
    `)
  })

  it("has the text styles it has in the reference, where it is a child of <body>, in a styled container", async () => {
    const styled = `${frame} text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums`
    const text = "A paragraph that is long enough to wrap in the card, unless the container's styles reach it."
    const result = await parity({
      reference: (
        <div className={styled}>
          <CossPreviewCard open>
            <CossPreviewCardTrigger className="w-32" href="#typography">typography</CossPreviewCardTrigger>
            <CossPreviewCardPopup><p>{text}</p></CossPreviewCardPopup>
          </CossPreviewCard>
        </div>
      ),
      effect: (h) =>
        PreviewCard(h, {
          props: { open: true, ...previewCardDefaults },
          onEmit: ignore,
          view: (previewCard) =>
            h.div.class(styled).children(
              PreviewCardTrigger(h, previewCard, { class: "w-32", element: h.a.attr("href", "#typography") })
                .children("typography"),
              PreviewCardPopup(h, previewCard)?.children(h.p.children(text))
            )
        }),
      scope: "[data-slot=preview-card-content]"
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner > preview-card-content: id (absent) is "(generated)"",
      ]
    `)
  })
})
