import { Icon } from "#lib/icons"
import { buttonVariants } from "#ui/button"
import {
  HoverCardContent,
  HoverCardTrigger,
  previewCardDefaults,
  PreviewCardPopup,
  PreviewCardTrigger
} from "#ui/preview-card"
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
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }

// The trigger sits in the middle of a tall box, so the card fits below it, the only side coss places it on.
const frame = "flex h-[30rem] items-center justify-center"

const root = document.documentElement
afterEach(() => root.classList.remove("dark"))

const StarIcon = (h: Html.H<never>) =>
  Icon(h, "star", [["path", {
    d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
  }]], { class: "size-3" })
const CornerUpLeftIcon = (h: Html.H<never>) =>
  Icon(h, "corner-up-left", [["path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" }], ["path", { d: "M9 14 4 9l5-5" }]], {
    class: "size-3"
  })

interface Case {
  readonly frame?: string
  /** coss's `PreviewCardPopup` props. */
  readonly popup?: Record<string, unknown>
  /** The kit's placement props, beside `open` and `sideOffset`. */
  readonly props?: Partial<PreviewCardProps>
  readonly class?: string
  readonly interact?: (body: HTMLElement) => Promise<void>
}

// A link with a short preview. The trigger has an id, so the card knows which link it is open for.
const openCase = (c: Case) =>
  parity({
    reference: (
      <div className={c.frame ?? frame}>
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
          h.div.class(c.frame ?? frame).children(
            PreviewCardTrigger(h, previewCard, { element: h.a.attrs({ href: "#typography", id: "typography" }) })
              .children("typography"),
            PreviewCardPopup(h, previewCard, { class: c.class })?.children("Typography is the art of arranging type.")
          )
      }),
    interact: c.interact
  })

// The styles of the text around a link, all of them inherited, in a table cell.
const cell = "h-[30rem] text-center font-mono text-xs uppercase italic whitespace-nowrap"
const longText = "A paragraph that is long enough to wrap in the card, unless the cell's styles reach it."

const inCell = () =>
  parity({
    reference: (
      <div className="bg-background text-foreground">
        <table className="w-full">
          <tbody>
            <tr>
              <td className={cell}>
                <CossPreviewCard open>
                  <CossPreviewCardTrigger href="#typography" id="typography">typography</CossPreviewCardTrigger>
                  <CossPreviewCardPopup>{longText}</CossPreviewCardPopup>
                </CossPreviewCard>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    ),
    effect: (h) =>
      PreviewCard(h, {
        props: { open: true, triggerId: "typography", ...previewCardDefaults },
        onEmit: ignore,
        view: (previewCard) =>
          h.div.class("bg-background text-foreground").children(
            h.table.class("w-full").children(
              h.tbody(
                h.tr(
                  h.td.class(cell).children(
                    PreviewCardTrigger(h, previewCard, {
                      element: h.a.attrs({ href: "#typography", id: "typography" })
                    })
                      .children("typography"),
                    PreviewCardPopup(h, previewCard)?.children(longText)
                  )
                )
              )
            )
          )
      })
  })

// What the pinned lines of an open card come from. The kit holds the gap to the link as padding on the positioner,
// and places it with `left` and `top` from an empty box in the top layer, not with a `transform`.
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, below by default", async () => {
    const result = await openCase({})
    expect(result.pixels).toEqual([])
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
  })

  it("aligned to the start", async () => {
    const result = await openCase({ popup: { align: "start" }, props: { align: "start" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "74px" is "78px"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "726px" is "-330px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "252px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "1024px" is "-856px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "600px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "128px 37px" is "128px 39px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 600, 256)" is "none"",
        "div[2] > preview-card-positioner: box 600,256 256×74 is 600,252 256×78",
      ]
    `)
  })

  it("aligned to the end, with a larger offset and a class", async () => {
    const result = await openCase({
      class: "w-80",
      popup: { align: "end", className: "w-80", sideOffset: 8 },
      props: { align: "end", sideOffset: 8 }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "54px" is "62px"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "746px" is "-314px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "252px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "960px" is "-680px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "360px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "8px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "160px 27px" is "160px 31px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 360, 260)" is "none"",
        "div[2] > preview-card-positioner: box 360,260 320×54 is 360,252 320×62",
      ]
    `)
  })

  it("kept mounted while closed, which draws nothing", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPreviewCard>
            <CossPreviewCardTrigger href="#typography">typography</CossPreviewCardTrigger>
            <CossPreviewCardPopup portalProps={{ keepMounted: true }}>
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
              PreviewCardTrigger(h, previewCard, { element: h.a.attr("href", "#typography") }).children("typography"),
              PreviewCardPopup(h, previewCard)?.children("Typography is the art of arranging type.")
            )
        }),
      // The closed card is hidden by its positioner on one side and by its portal on the other.
      scope: "[data-slot=preview-card-trigger]"
    })
    expect(result.effectHtml).toContain("preview-card-content")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the card's own attributes and style", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPreviewCard open>
            <CossPreviewCardTrigger href="#typography" id="typography">typography</CossPreviewCardTrigger>
            <CossPreviewCardPopup aria-label="Preview" style={{ maxWidth: "10rem" }}>
              Typography is the art of arranging type.
            </CossPreviewCardPopup>
          </CossPreviewCard>
        </div>
      ),
      effect: (h) =>
        PreviewCard(h, {
          props: { open: true, triggerId: "typography", ...previewCardDefaults },
          onEmit: ignore,
          view: (previewCard) =>
            h.div.class(frame).children(
              PreviewCardTrigger(h, previewCard, { element: h.a.attrs({ href: "#typography", id: "typography" }) })
                .children("typography"),
              PreviewCardPopup(h, previewCard)
                ?.attr("aria-label", "Preview")
                .style({ maxWidth: "10rem" })
                .children("Typography is the art of arranging type.")
            )
        })
    })
    expect(result.effectHtml).toContain("aria-label=\"Preview\"")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "94px" is "98px"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "706px" is "-350px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "252px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "1120px" is "-720px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "560px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "80px 47px" is "80px 49px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 560, 256)" is "none"",
        "div[2] > preview-card-positioner: box 560,256 160×94 is 560,252 160×98",
      ]
    `)
  })

  it("a repository card on a ghost button", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPreviewCard open>
            <CossPreviewCardTrigger id="repo" render={<CossButton variant="ghost" />}>
              coss.com/ui
            </CossPreviewCardTrigger>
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
                element: h.a.class(buttonVariants({ variant: "ghost" })).attr("href", "#repo").id("repo")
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
        })
    })
    expect(result.pixels).toEqual([])
    // The trigger is the kit's `<a>`, where the design draws a `<button>`.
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
        })
    })
    expect(result.pixels).toEqual([])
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
  })

  it("as wide as its content, with a class", async () => {
    const result = await openCase({ class: "w-auto", popup: { className: "w-auto" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "54px" is "58px"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "746px" is "-310px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "252px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "1002.41px" is "-778.594px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "501px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "138.797px 27px" is "138.797px 29px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 501, 256)" is "none"",
        "div[2] > preview-card-positioner: --transform-origin "139.00000000000003px -4px" is "139px -4px"",
        "div[2] > preview-card-positioner: box 501,256 277.59×54 is 501,252 277.59×58",
      ]
    `)
  })

  it("in the dark", async () => {
    root.classList.add("dark")
    const result = await openCase({ frame: `${frame} bg-background text-foreground` })
    expect(result.pixels).toEqual([])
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
  })

  it("with the link hovered", async () => {
    const result = await openCase({
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=preview-card-trigger]")!)
    })
    expect(result.pixels).toEqual([])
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
  })

  it("with the link focused", async () => {
    const result = await openCase({ interact: () => userEvent.keyboard("{Tab}") })
    expect(result.pixels).toEqual([])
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
  })

  it("in a table cell with text styles of its own, which stop at the card", async () => {
    const result = await inCell()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "94px" is "98px"",
        "div[2] > preview-card-positioner: border-collapse "separate" is "collapse"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "706px" is "-345px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "247px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "1024px" is "-768px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "512px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "128px 47px" is "128px 49px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 512, 251)" is "none"",
        "div[2] > preview-card-positioner: -webkit-border-horizontal-spacing, -webkit-border-vertical-spacing "0px" is "2px"",
        "div[2] > preview-card-positioner: box 512,251 256×94 is 512,247 256×98",
      ]
    `)
  })

  it("in a table cell with text styles of its own, in the dark", async () => {
    root.classList.add("dark")
    const result = await inCell()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > preview-card-positioner: block-size, height "94px" is "98px"",
        "div[2] > preview-card-positioner: border-collapse "separate" is "collapse"",
        "div[2] > preview-card-positioner: bottom, inset-block-end "706px" is "-345px"",
        "div[2] > preview-card-positioner: inset-block-start, top "0px" is "247px"",
        "div[2] > preview-card-positioner: inset-inline-end, right "1024px" is "-768px"",
        "div[2] > preview-card-positioner: inset-inline-start, left "0px" is "512px"",
        "div[2] > preview-card-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > preview-card-positioner: perspective-origin, transform-origin "128px 47px" is "128px 49px"",
        "div[2] > preview-card-positioner: transform "matrix(1, 0, 0, 1, 512, 251)" is "none"",
        "div[2] > preview-card-positioner: -webkit-border-horizontal-spacing, -webkit-border-vertical-spacing "0px" is "2px"",
        "div[2] > preview-card-positioner: box 512,251 256×94 is 512,247 256×98",
      ]
    `)
  })
})
