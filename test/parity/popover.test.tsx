import { Button as CossButton } from "@coss/ui/components/button"
import { Field as CossField } from "@coss/ui/components/field"
import { Form as CossForm } from "@coss/ui/components/form"
import { InputGroup as CossInputGroup, InputGroupAddon as CossInputGroupAddon, InputGroupInput as CossInputGroupInput } from "@coss/ui/components/input-group"
import {
  Popover as CossPopover,
  PopoverClose as CossPopoverClose,
  PopoverContent as CossPopoverContent,
  PopoverCreateHandle as CossPopoverCreateHandle,
  PopoverDescription as CossPopoverDescription,
  PopoverPopup as CossPopoverPopup,
  PopoverTitle as CossPopoverTitle,
  PopoverTrigger as CossPopoverTrigger
} from "@coss/ui/components/popover"
import { Textarea as CossTextarea } from "@coss/ui/components/textarea"
import type { Html } from "effect/ui/html"
import { Field, Form, Popover, type PopoverProps } from "effect/ui/kit"
import { BellIcon as CossBellIcon, InfoIcon as CossInfoIcon, UserIcon as CossUserIcon, XIcon as CossXIcon } from "lucide-react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Icon, InfoIcon, XIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import {
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverPopup,
  type PopoverPopupOptions,
  PopoverTitle,
  PopoverTrigger,
  popoverDefaults
} from "#ui/popover"
import { Textarea } from "#ui/textarea"
import { parity } from "../support/parity.tsx"

const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }

// The trigger sits in the middle of a tall box, so the popup fits on every side.
const frame = "flex h-[30rem] items-center justify-center"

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

const BellIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "bell", [
    ["path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }],
    ["path", {
      d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"
    }]
  ])
const UserIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "user", [
    ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }],
    ["circle", { cx: "12", cy: "7", r: "4" }]
  ])

interface Case {
  readonly frame?: string
  /** coss's `PopoverPopup` props. */
  readonly popup?: Record<string, unknown>
  /** The kit's placement props, beside `open` and `sideOffset`. */
  readonly props?: Partial<PopoverProps>
  readonly options?: PopoverPopupOptions<never>
  readonly element?: ((h: Html.H<never>) => NonNullable<PopoverPopupOptions<never>["element"]>) | undefined
  readonly interact?: (body: HTMLElement) => Promise<void>
}

// A title, a description and a close button, as in coss's docs.
const openCase = (c: Case) =>
  parity({
    reference: (
      <div className={c.frame ?? frame}>
        <CossPopover open>
          <CossPopoverTrigger render={<CossButton variant="outline" />}>Open Popover</CossPopoverTrigger>
          <CossPopoverPopup {...c.popup}>
            <CossPopoverTitle>Popover Title</CossPopoverTitle>
            <CossPopoverDescription>Popover Description</CossPopoverDescription>
            <CossPopoverClose>Close</CossPopoverClose>
          </CossPopoverPopup>
        </CossPopover>
      </div>
    ),
    effect: (h) =>
      Popover(h, {
        props: { open: true, ...popoverDefaults, ...c.props },
        onEmit: ignore,
        view: (popover) =>
          h.div.class(c.frame ?? frame).children(
            Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
            PopoverPopup(h, popover, { ...c.options, element: c.element?.(h) })?.children(
              PopoverTitle(h, popover).children("Popover Title"),
              PopoverDescription(h, popover).children("Popover Description"),
              PopoverClose(h, popover).children("Close")
            )
          )
      }),
    interact: c.interact
  })

// The styles of the text around a trigger, all of them inherited, in a table cell.
const cell = "h-[30rem] text-center font-mono text-xs uppercase italic whitespace-nowrap"
const longText = "A paragraph that is long enough to wrap in the popup, unless the cell's styles reach it."

const inCell = (styles = cell) =>
  parity({
    reference: (
      <div className="bg-background text-foreground">
        <table className="w-full">
          <tbody>
            <tr>
              <td className={styles}>
                <CossPopover open>
                  <CossPopoverTrigger render={<CossButton variant="outline" />}>Open Popover</CossPopoverTrigger>
                  <CossPopoverPopup className="w-80">
                    <CossPopoverTitle>Title</CossPopoverTitle>
                    <CossPopoverDescription>{longText}</CossPopoverDescription>
                    <p>{longText}</p>
                    <CossPopoverClose>Close</CossPopoverClose>
                  </CossPopoverPopup>
                </CossPopover>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    ),
    effect: (h) =>
      Popover(h, {
        props: { open: true, ...popoverDefaults },
        onEmit: ignore,
        view: (popover) =>
          h.div.class("bg-background text-foreground").children(
            h.table.class("w-full").children(
              h.tbody(
                h.tr(
                  h.td.class(styles).children(
                    Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
                    PopoverPopup(h, popover, { class: "w-80" })?.children(
                      PopoverTitle(h, popover).children("Title"),
                      PopoverDescription(h, popover).children(longText),
                      h.p.children(longText),
                      PopoverClose(h, popover).children("Close")
                    )
                  )
                )
              )
            )
          )
      })
  })

// What the pinned lines of an open popover come from. The kit holds the gap to the trigger as padding around the
// popup's size (`box-sizing`), aligns the popup in the positioner, places the positioner from an empty box in the
// top layer (`bottom` and `right`), and on whole pixels.
describe("popover", () => {
  it("closed: the trigger alone", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover>
            <CossPopoverTrigger render={<CossButton variant="outline" />}>Open Popover</CossPopoverTrigger>
            <CossPopoverPopup>Content</CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: false, ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
              PopoverPopup(h, popover)?.children("Content")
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
        "div[2] > popover-positioner: bottom, inset-block-end "444px" is "-356px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "560px" is "-720.047px"",
        "div[2] > popover-positioner: inset-inline-start, left "559.969px" is "560px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "80.0156px 48px" is "80.0156px 50px"",
        "div[2] > popover-positioner: transform-origin "80.0234px 48px" is "80.0234px 50px"",
        "div[2] > popover-positioner: --transform-origin "80.00000000000001px -4px" is "80px -4px"",
        "div[2] > popover-positioner: box 559.95,260 160.05×96 is 560,256 160.05×100",
        "div[2] > popover-positioner > popover-popup: box 559.95,260 160.05×96 is 560,260 160.05×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 560.95,261 158.05×94 is 561,261 158.05×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 576.95,277 126.05×62 is 577,277 126.05×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 576.95,277 126.05×18 is 577,277 126.05×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 576.95,295 126.05×20 is 577,295 126.05×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 576.95,315 40.91×24 is 577,315 40.91×24",
      ]
    `)
  })

  it("top", async () => {
    const result = await openCase({ popup: { side: "top" }, props: { side: "top" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: align-content "normal" is "flow-end"",
        "div[2] > popover-positioner: bottom, inset-block-end "580px" is "-224px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: display "block" is "grid"",
        "div[2] > popover-positioner: grid-template-columns "none" is "160.047px"",
        "div[2] > popover-positioner: grid-template-rows "none" is "96px"",
        "div[2] > popover-positioner: inset-inline-end, right "560px" is "-720.047px"",
        "div[2] > popover-positioner: inset-inline-start, left "559.969px" is "560px"",
        "div[2] > popover-positioner: padding-block-end, padding-bottom "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "80.0156px 48px" is "80.0156px 50px"",
        "div[2] > popover-positioner: transform-origin "80.0234px 48px" is "80.0234px 50px"",
        "div[2] > popover-positioner: transition-property "top, left, right, bottom, transform" is "left"",
        "div[2] > popover-positioner: --transform-origin "80.00000000000001px calc(100% + 4px)" is "80px calc(100% + 4px)"",
        "div[2] > popover-positioner: box 559.95,124 160.05×96 is 560,124 160.05×100",
        "div[2] > popover-positioner > popover-popup: min-block-size, min-height, min-inline-size, min-width "0px" is "auto"",
        "div[2] > popover-positioner > popover-popup: position "absolute" is "relative"",
        "div[2] > popover-positioner > popover-popup: box 559.95,124 160.05×96 is 560,124 160.05×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 560.95,125 158.05×94 is 561,125 158.05×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 576.95,141 126.05×62 is 577,141 126.05×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 576.95,141 126.05×18 is 577,141 126.05×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 576.95,159 126.05×20 is 577,159 126.05×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 576.95,179 40.91×24 is 577,179 40.91×24",
      ]
    `)
  })

  it("left, aligned to the start", async () => {
    const result = await openCase({ popup: { align: "start", side: "left" }, props: { align: "start", side: "left" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "480px" is "-320px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: display "block" is "grid"",
        "div[2] > popover-positioner: grid-template-columns "none" is "160.047px"",
        "div[2] > popover-positioner: grid-template-rows "none" is "96px"",
        "div[2] > popover-positioner: inset-inline-end, right "701.172px" is "-583.047px"",
        "div[2] > popover-positioner: inset-inline-start, left "418.797px" is "419px"",
        "div[2] > popover-positioner: justify-content "normal" is "flow-end"",
        "div[2] > popover-positioner: padding-inline-end, padding-right "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "80.0156px 48px" is "82.0156px 48px"",
        "div[2] > popover-positioner: transform-origin "80.0234px 48px" is "82.0234px 48px"",
        "div[2] > popover-positioner: transition-property "top, left, right, bottom, transform" is "top"",
        "div[2] > popover-positioner: box 418.78,224 160.05×96 is 419,224 164.05×96",
        "div[2] > popover-positioner > popover-popup: min-block-size, min-height, min-inline-size, min-width "0px" is "auto"",
        "div[2] > popover-positioner > popover-popup: position "absolute" is "relative"",
        "div[2] > popover-positioner > popover-popup: box 418.78,224 160.05×96 is 419,224 160.05×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 419.78,225 158.05×94 is 420,225 158.05×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 435.78,241 126.05×62 is 436,241 126.05×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 435.78,241 126.05×18 is 436,241 126.05×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 435.78,259 126.05×20 is 436,259 126.05×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 435.78,279 40.91×24 is 436,279 40.91×24",
      ]
    `)
  })

  it("right, aligned to the end", async () => {
    const result = await openCase({ popup: { align: "end", side: "right" }, props: { align: "end", side: "right" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "544px" is "-256px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-inline-end, right "418.812px" is "-861.047px"",
        "div[2] > popover-positioner: inset-inline-start, left "701.141px" is "697px"",
        "div[2] > popover-positioner: padding-inline-start, padding-left "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "80.0156px 48px" is "82.0156px 48px"",
        "div[2] > popover-positioner: transform-origin "80.0234px 48px" is "82.0234px 48px"",
        "div[2] > popover-positioner: box 701.14,160 160.05×96 is 697,160 164.05×96",
        "div[2] > popover-positioner > popover-popup: box 701.14,160 160.05×96 is 701,160 160.05×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 702.14,161 158.05×94 is 702,161 158.05×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 718.14,177 126.05×62 is 718,177 126.05×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 718.14,177 126.05×18 is 718,177 126.05×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 718.14,195 126.05×20 is 718,195 126.05×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 718.14,215 40.91×24 is 718,215 40.91×24",
      ]
    `)
  })

  it("bottom, aligned to the start, with offsets and a class", async () => {
    const result = await openCase({
      popup: { align: "start", alignOffset: 6, className: "w-80", sideOffset: 10 },
      props: { align: "start", alignOffset: 6, sideOffset: 10 },
      options: { class: "w-80" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "438px" is "-362px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "266px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "371.156px" is "-909px"",
        "div[2] > popover-positioner: inset-inline-start, left "588.844px" is "589px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "10px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "160px 48px" is "160px 53px"",
        "div[2] > popover-positioner: box 588.84,266 320×96 is 589,256 320×106",
        "div[2] > popover-positioner > popover-popup: box 588.84,266 320×96 is 589,266 320×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 589.84,267 318×94 is 590,267 318×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 605.84,283 286×62 is 606,283 286×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 605.84,283 286×18 is 606,283 286×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 605.84,301 286×20 is 606,301 286×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 605.84,321 40.91×24 is 606,321 40.91×24",
      ]
    `)
  })

  it("a feedback form", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover open>
            <CossPopoverTrigger render={<CossButton variant="outline" />}>Open Popover</CossPopoverTrigger>
            <CossPopoverPopup className="w-80">
              <div className="mb-4">
                <CossPopoverTitle className="text-base">Send us feedback</CossPopoverTitle>
                <CossPopoverDescription>Let us know how we can improve.</CossPopoverDescription>
              </div>
              <CossForm className="flex w-full flex-col gap-4">
                <CossField>
                  <CossTextarea aria-label="Send feedback" id="feedback" placeholder="How can we improve?" />
                </CossField>
                <CossButton type="submit">Send feedback</CossButton>
              </CossForm>
            </CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
              PopoverPopup(h, popover, { class: "w-80" })?.children(
                h.div.class("mb-4").children(
                  PopoverTitle(h, popover, { class: "text-base" }).children("Send us feedback"),
                  PopoverDescription(h, popover).children("Let us know how we can improve.")
                ),
                Form(h, {
                  props: {},
                  onEmit: { Submitted: () => undefined },
                  view: (form) =>
                    FormRoot(h, form, { class: "flex w-full flex-col gap-4" }).children(
                      Field(h, {
                        props: {},
                        view: (field) =>
                          FieldRoot(h, field).children(
                            Textarea(h, { element: field.control(h.textarea) }).attrs({
                              "aria-label": "Send feedback",
                              id: "feedback",
                              placeholder: "How can we improve?"
                            })
                          )
                      }),
                      Button(h, { type: "submit" }).children("Send feedback")
                    )
                })
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "326px" is "-474px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "480.016px" is "-800px"",
        "div[2] > popover-positioner: inset-inline-start, left "479.992px" is "480px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "160px 107px" is "160px 109px"",
        "div[2] > popover-positioner: box 479.98,260 320×214 is 480,256 320×218",
        "div[2] > popover-positioner > popover-popup: box 479.98,260 320×214 is 480,260 320×214",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 480.98,261 318×212 is 481,261 318×212",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 496.98,277 286×180 is 497,277 286×180",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div: box 496.98,277 286×44 is 497,277 286×44",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div > popover-title: box 496.98,277 286×24 is 497,277 286×24",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div > popover-description: box 496.98,301 286×20 is 497,301 286×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > form: box 496.98,337 286×120 is 497,337 286×120",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > form > field: box 496.98,337 286×72 is 497,337 286×72",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > form > field > textarea-control: box 496.98,337 286×72 is 497,337 286×72",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > form > field > textarea-control > textarea: box 497.98,338 284×70 is 498,338 284×70",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > form > button: box 496.98,425 286×32 is 497,425 286×32",
      ]
    `)
  })

  it("with a close button in the corner", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover open>
            <CossPopoverTrigger render={<CossButton variant="outline" />}>Open Popover</CossPopoverTrigger>
            <CossPopoverPopup className="w-80">
              <CossPopoverClose
                aria-label="Close"
                className="absolute end-2 top-2"
                render={<CossButton size="icon" variant="ghost" />}
              >
                <CossXIcon />
              </CossPopoverClose>
              <div className="mb-2">
                <CossPopoverTitle className="text-base">Notifications</CossPopoverTitle>
                <CossPopoverDescription>You are all caught up. Good job!</CossPopoverDescription>
              </div>
              <CossPopoverClose render={<CossButton variant="outline" />}>Close</CossPopoverClose>
            </CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
              PopoverPopup(h, popover, { class: "w-80" })?.children(
                Button(h, {
                  element: PopoverClose(h, popover, { class: "absolute end-2 top-2" }),
                  size: "icon",
                  variant: "ghost"
                }).attr("aria-label", "Close").children(XIcon(h)),
                h.div.class("mb-2").children(
                  PopoverTitle(h, popover, { class: "text-base" }).children("Notifications"),
                  PopoverDescription(h, popover).children("You are all caught up. Good job!")
                ),
                Button(h, { element: PopoverClose(h, popover), variant: "outline" }).children("Close")
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "422px" is "-378px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "480.016px" is "-800px"",
        "div[2] > popover-positioner: inset-inline-start, left "479.992px" is "480px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "160px 59px" is "160px 61px"",
        "div[2] > popover-positioner: box 479.98,260 320×118 is 480,256 320×122",
        "div[2] > popover-positioner > popover-popup: box 479.98,260 320×118 is 480,260 320×118",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 480.98,261 318×116 is 481,261 318×116",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 496.98,277 286×84 is 497,277 286×84",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close[1]: box 758.98,269 32×32 is 759,269 32×32",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close[1] > svg: box 766.98,277 16×16 is 767,277 16×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close[1] > svg > path[1]: box 770.98,281 8×8 is 771,281 8×8",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close[1] > svg > path[2]: box 770.98,281 8×8 is 771,281 8×8",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div: box 496.98,277 286×44 is 497,277 286×44",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div > popover-title: box 496.98,277 286×24 is 497,277 286×24",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div > popover-description: box 496.98,301 286×20 is 497,301 286×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close[2]: box 496.98,329 59.8×32 is 497,329 59.8×32",
      ]
    `)
  })

  it("tooltip style, opened by hover, in an input group", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossInputGroup>
            <CossInputGroupInput aria-label="Password" placeholder="Password" type="password" />
            <CossInputGroupAddon align="inline-end">
              <CossPopover open>
                <CossPopoverTrigger
                  openOnHover
                  render={<CossButton aria-label="Password requirements" size="icon-xs" variant="ghost" />}
                >
                  <CossInfoIcon />
                </CossPopoverTrigger>
                <CossPopoverPopup aria-label="Password requirements" side="top" tooltipStyle>
                  <p>Min. 8 characters</p>
                </CossPopoverPopup>
              </CossPopover>
            </CossInputGroupAddon>
          </CossInputGroup>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, side: "top", ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(frame).children(
              InputGroup(h).children(
                InputGroupInput(h).attrs({ "aria-label": "Password", placeholder: "Password", type: "password" }),
                InputGroupAddon(h, { align: "inline-end" }).children(
                  Button(h, {
                    element: PopoverTrigger(h, popover, { openOnHover: true }),
                    size: "icon-xs",
                    variant: "ghost"
                  }).attr("aria-label", "Password requirements").children(InfoIcon(h))
                )
              ),
              PopoverPopup(h, popover, {
                element: h.div.attr("aria-label", "Password requirements"),
                tooltipStyle: true
              })?.children(h.p("Min. 8 characters"))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: align-content "normal" is "flow-end"",
        "div[2] > popover-positioner: bottom, inset-block-end "576px" is "-228px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: display "block" is "grid"",
        "div[2] > popover-positioner: grid-template-columns "none" is "110.047px"",
        "div[2] > popover-positioner: grid-template-rows "none" is "26px"",
        "div[2] > popover-positioner: inset-inline-end, right "5.01562px" is "-1275.05px"",
        "div[2] > popover-positioner: inset-inline-start, left "1164.95px" is "1165px"",
        "div[2] > popover-positioner: padding-block-end, padding-bottom "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "55.0156px 13px" is "55.0156px 15px"",
        "div[2] > popover-positioner: transform-origin "55.0234px 13px" is "55.0234px 15px"",
        "div[2] > popover-positioner: transition-property "top, left, right, bottom, transform" is "left"",
        "div[2] > popover-positioner: --transform-origin "99.02350000000003px calc(100% + 4px)" is "99px calc(100% + 4px)"",
        "div[2] > popover-positioner: box 1164.94,198 110.05×26 is 1165,198 110.05×30",
        "div[2] > popover-positioner > popover-popup: min-block-size, min-height, min-inline-size, min-width "0px" is "auto"",
        "div[2] > popover-positioner > popover-popup: position "absolute" is "relative"",
        "div[2] > popover-positioner > popover-popup: transform-origin "99.0235px 30px" is "99px 30px"",
        "div[2] > popover-positioner > popover-popup: box 1164.94,198 110.05×26 is 1165,198 110.05×26",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 1165.94,199 108.05×24 is 1166,199 108.05×24",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 1173.94,203 92.05×16 is 1174,203 92.05×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > p: box 1173.94,203 92.05×16 is 1174,203 92.05×16",
      ]
    `)
  })

  it("one popup for several triggers, PopoverContent", async () => {
    const handle = CossPopoverCreateHandle<string>()
    const result = await parity({
      reference: (
        <div className={frame}>
          <div className="flex gap-2">
            <CossPopoverTrigger
              handle={handle}
              id="notifications"
              payload="notifications"
              render={<CossButton aria-label="Notifications" size="icon" variant="outline" />}
            >
              <CossBellIcon aria-hidden="true" />
            </CossPopoverTrigger>
            <CossPopoverTrigger
              handle={handle}
              id="profile"
              payload="profile"
              render={<CossButton aria-label="Profile" size="icon" variant="outline" />}
            >
              <CossUserIcon aria-hidden="true" />
            </CossPopoverTrigger>
            <CossPopover handle={handle} open triggerId="profile">
              <CossPopoverContent aria-label="Profile" className="min-w-none">
                <div className="w-48">
                  <h4 className="line-clamp-1 font-medium text-sm">Mark Andersson</h4>
                  <CossButton className="mt-3 w-full" size="sm" variant="outline">Log out</CossButton>
                </div>
              </CossPopoverContent>
            </CossPopover>
          </div>
        </div>
      ),
      effect: (h) =>
        h.div.class(frame).children(
          Popover(h, {
            props: { open: true, triggerId: "profile", ...popoverDefaults },
            onEmit: ignore,
            view: (popover) =>
              h.div.class("flex gap-2").children(
                Button(h, {
                  element: PopoverTrigger(h, popover, { element: h.button.id("notifications") }),
                  size: "icon",
                  variant: "outline"
                }).attr("aria-label", "Notifications").children(BellIcon(h).attr("aria-hidden", "true")),
                Button(h, {
                  element: PopoverTrigger(h, popover, { element: h.button.id("profile") }),
                  size: "icon",
                  variant: "outline"
                }).attr("aria-label", "Profile").children(UserIcon(h).attr("aria-hidden", "true")),
                PopoverContent(h, popover, { class: "min-w-none", element: h.div.attr("aria-label", "Profile") })?.children(
                  h.div.class("w-48").children(
                    h.h4.class("line-clamp-1 font-medium text-sm").children("Mark Andersson"),
                    Button(h, { class: "mt-3 w-full", size: "sm", variant: "outline" }).children("Log out")
                  )
                )
              )
          })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "446px" is "-354px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "507px" is "-773px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "113px 47px" is "113px 49px"",
        "div[2] > popover-positioner: box 547,260 226×94 is 547,256 226×98",
      ]
    `)
  })

  it("a disabled trigger", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover>
            <CossPopoverTrigger className="font-bold" disabled render={<CossButton variant="outline" />}>
              Open Popover
            </CossPopoverTrigger>
            <CossPopoverPopup>Content</CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: false, ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(frame).children(
              // `Button` writes its own `disabled`, so it is told too.
              Button(h, {
                element: PopoverTrigger(h, popover, { class: "font-bold", disabled: true }),
                disabled: true,
                variant: "outline"
              }).children("Open Popover"),
              PopoverPopup(h, popover)?.children("Content")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the popup's own attributes and style, another heading, classes on every part", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover open>
            <CossPopoverTrigger>Open</CossPopoverTrigger>
            <CossPopoverPopup id="settings" style={{ maxWidth: "10rem" }}>
              <CossPopoverTitle className="text-base" render={<h3 className="title" />}>Popover Title</CossPopoverTitle>
              <CossPopoverDescription className="mt-1" title="More">Popover Description</CossPopoverDescription>
              <CossPopoverClose className="underline">Close</CossPopoverClose>
            </CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, id: "settings", ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(frame).children(
              PopoverTrigger(h, popover).children("Open"),
              PopoverPopup(h, popover, { element: h.div.style({ maxWidth: "10rem" }) })?.children(
                PopoverTitle(h, popover, { class: "text-base", element: h.h3.class("title") }).children("Popover Title"),
                PopoverDescription(h, popover, { class: "mt-1" })
                  .attr("title", "More")
                  .children("Popover Description"),
                PopoverClose(h, popover, { class: "underline" }).children("Close")
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "418px" is "-382px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "256px" is "252px"",
        "div[2] > popover-positioner: inset-inline-end, right "560.016px" is "-720px"",
        "div[2] > popover-positioner: inset-inline-start, left "559.992px" is "560px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "80px 63px" is "80px 65px"",
        "div[2] > popover-positioner: box 559.98,256 160×126 is 560,252 160×130",
        "div[2] > popover-positioner > popover-popup: box 559.98,256 160×126 is 560,256 160×126",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 560.98,257 158×124 is 561,257 158×124",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 576.98,273 126×92 is 577,273 126×92",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 576.98,273 126×24 is 577,273 126×24",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 576.98,301 126×40 is 577,301 126×40",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 576.98,341 40.91×24 is 577,341 40.91×24",
      ]
    `)
  })

  it("around a calendar", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover open>
            <CossPopoverTrigger render={<CossButton variant="outline" />}>Pick a date</CossPopoverTrigger>
            <CossPopoverPopup>
              <div data-slot="calendar">September</div>
            </CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Pick a date"),
              PopoverPopup(h, popover)?.children(h.div.attr("data-slot", "calendar").children("September"))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "498px" is "-302px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "591.891px" is "-688.25px"",
        "div[2] > popover-positioner: inset-inline-start, left "591.867px" is "592px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "48.125px 21px" is "48.125px 23px"",
        "div[2] > popover-positioner: box 591.86,260 96.25×42 is 592,256 96.25×46",
        "div[2] > popover-positioner > popover-popup: box 591.86,260 96.25×42 is 592,260 96.25×42",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 592.86,261 94.25×40 is 593,261 94.25×40",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 600.86,269 78.25×24 is 601,269 78.25×24",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar: box 600.86,269 78.25×24 is 601,269 78.25×24",
      ]
    `)
  })

  it("in the dark", async () => {
    root.classList.add("dark")
    const result = await openCase({ frame: `${frame} bg-background text-foreground` })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "444px" is "-356px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.97 0 none)"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "560px" is "-720.047px"",
        "div[2] > popover-positioner: inset-inline-start, left "559.969px" is "560px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "80.0156px 48px" is "80.0156px 50px"",
        "div[2] > popover-positioner: transform-origin "80.0234px 48px" is "80.0234px 50px"",
        "div[2] > popover-positioner: --transform-origin "80.00000000000001px -4px" is "80px -4px"",
        "div[2] > popover-positioner: box 559.95,260 160.05×96 is 560,256 160.05×100",
        "div[2] > popover-positioner > popover-popup: box 559.95,260 160.05×96 is 560,260 160.05×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 560.95,261 158.05×94 is 561,261 158.05×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 576.95,277 126.05×62 is 577,277 126.05×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 576.95,277 126.05×18 is 577,277 126.05×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 576.95,295 126.05×20 is 577,295 126.05×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 576.95,315 40.91×24 is 577,315 40.91×24",
      ]
    `)
  })

  it("with the trigger hovered", async () => {
    const result = await openCase({
      interact: (body) => userEvent.hover(body.querySelector("[data-slot=popover-trigger]")!)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "444px" is "-356px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "560px" is "-720.047px"",
        "div[2] > popover-positioner: inset-inline-start, left "559.969px" is "560px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "80.0156px 48px" is "80.0156px 50px"",
        "div[2] > popover-positioner: transform-origin "80.0234px 48px" is "80.0234px 50px"",
        "div[2] > popover-positioner: --transform-origin "80.00000000000001px -4px" is "80px -4px"",
        "div[2] > popover-positioner: box 559.95,260 160.05×96 is 560,256 160.05×100",
        "div[2] > popover-positioner > popover-popup: box 559.95,260 160.05×96 is 560,260 160.05×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 560.95,261 158.05×94 is 561,261 158.05×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 576.95,277 126.05×62 is 577,277 126.05×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 576.95,277 126.05×18 is 577,277 126.05×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 576.95,295 126.05×20 is 577,295 126.05×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 576.95,315 40.91×24 is 577,315 40.91×24",
      ]
    `)
  })

  it("with the focus on its close button", async () => {
    const result = await openCase({
      interact: async (body) => body.querySelector<HTMLElement>("[data-slot=popover-close]")!.focus()
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "444px" is "-356px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "560px" is "-720.047px"",
        "div[2] > popover-positioner: inset-inline-start, left "559.969px" is "560px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "80.0156px 48px" is "80.0156px 50px"",
        "div[2] > popover-positioner: transform-origin "80.0234px 48px" is "80.0234px 50px"",
        "div[2] > popover-positioner: --transform-origin "80.00000000000001px -4px" is "80px -4px"",
        "div[2] > popover-positioner: box 559.95,260 160.05×96 is 560,256 160.05×100",
        "div[2] > popover-positioner > popover-popup: box 559.95,260 160.05×96 is 560,260 160.05×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 560.95,261 158.05×94 is 561,261 158.05×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 576.95,277 126.05×62 is 577,277 126.05×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 576.95,277 126.05×18 is 577,277 126.05×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 576.95,295 126.05×20 is 577,295 126.05×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 576.95,315 40.91×24 is 577,315 40.91×24",
      ]
    `)
  })

  it("in a table cell with text styles of its own, which stop at the popup", async () => {
    const result = await inCell()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: border-collapse "separate" is "collapse"",
        "div[2] > popover-positioner: bottom, inset-block-end "352px" is "-448px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "480.016px" is "-800px"",
        "div[2] > popover-positioner: inset-inline-start, left "479.992px" is "480px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "160px 94px" is "160px 96px"",
        "div[2] > popover-positioner: -webkit-border-horizontal-spacing, -webkit-border-vertical-spacing "0px" is "2px"",
        "div[2] > popover-positioner: box 479.98,260 320×188 is 480,256 320×192",
        "div[2] > popover-positioner > popover-popup: box 479.98,260 320×188 is 480,260 320×188",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 480.98,261 318×186 is 481,261 318×186",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 496.98,277 286×154 is 497,277 286×154",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 496.98,277 286×18 is 497,277 286×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 496.98,295 286×40 is 497,295 286×40",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > p: box 496.98,335 286×72 is 497,335 286×72",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 496.98,407 40.91×24 is 497,407 40.91×24",
      ]
    `)
  })

  it("in a table cell with text styles of its own, in the dark", async () => {
    root.classList.add("dark")
    const result = await inCell()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: border-collapse "separate" is "collapse"",
        "div[2] > popover-positioner: bottom, inset-block-end "352px" is "-448px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.97 0 none)"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "480.016px" is "-800px"",
        "div[2] > popover-positioner: inset-inline-start, left "479.992px" is "480px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "160px 94px" is "160px 96px"",
        "div[2] > popover-positioner: -webkit-border-horizontal-spacing, -webkit-border-vertical-spacing "0px" is "2px"",
        "div[2] > popover-positioner: box 479.98,260 320×188 is 480,256 320×192",
        "div[2] > popover-positioner > popover-popup: box 479.98,260 320×188 is 480,260 320×188",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 480.98,261 318×186 is 481,261 318×186",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 496.98,277 286×154 is 497,277 286×154",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 496.98,277 286×18 is 497,277 286×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 496.98,295 286×40 is 497,295 286×40",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > p: box 496.98,335 286×72 is 497,335 286×72",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 496.98,407 40.91×24 is 497,407 40.91×24",
      ]
    `)
  })

  it("in text with every other inherited style, which stop at the popup", async () => {
    const result = await inCell(
      "h-[30rem] cursor-text select-none text-right indent-4 font-bold tabular-nums tracking-widest text-balance break-all whitespace-pre text-shadow-md"
    )
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: border-collapse "separate" is "collapse"",
        "div[2] > popover-positioner: bottom, inset-block-end "352px" is "-448px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "5px" is "-1275px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "160px 94px" is "160px 96px"",
        "div[2] > popover-positioner: -webkit-border-horizontal-spacing, -webkit-border-vertical-spacing "0px" is "2px"",
        "div[2] > popover-positioner: box 955,260 320×188 is 955,256 320×192",
      ]
    `)
  })
})
