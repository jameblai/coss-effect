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
import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import { CheckboxGroup as CossCheckboxGroup } from "@coss/ui/components/checkbox-group"
import { Group as CossGroup, GroupSeparator as CossGroupSeparator } from "@coss/ui/components/group"
import { Label as CossLabel } from "@coss/ui/components/label"
import type { Html } from "effect/ui/html"
import { CheckboxGroup, Field, Form, Popover, type PopoverProps } from "effect/ui/kit"
import { BellIcon as CossBellIcon, ChevronDownIcon as CossChevronDownIcon, InfoIcon as CossInfoIcon, UserIcon as CossUserIcon, XIcon as CossXIcon } from "lucide-react"
import { describe, expect, it } from "vitest"
import { ChevronDownIcon, Icon, InfoIcon, XIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Group, GroupSeparator } from "#ui/group"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { Label } from "#ui/label"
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

// Base UI moves the positioner to a portal at the end of <body>. The kit's portal is a popover in place.
const scope = ["[data-slot=popover-trigger]", "[data-slot=popover-positioner]"]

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
  /** coss's `PopoverPopup` props. */
  readonly popup?: Record<string, unknown>
  /** The kit's placement props, beside `open` and `sideOffset`. */
  readonly props?: Partial<PopoverProps>
  readonly options?: PopoverPopupOptions<never>
  readonly element?: ((h: Html.H<never>) => NonNullable<PopoverPopupOptions<never>["element"]>) | undefined
}

// A title, a description and a close button, as in coss's docs.
const openCase = (c: Case) =>
  parity({
    reference: (
      <div className={frame}>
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
          h.div.class(frame).children(
            Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
            PopoverPopup(h, popover, { ...c.options, element: c.element?.(h) })?.children(
              PopoverTitle(h, popover).children("Popover Title"),
              PopoverDescription(h, popover).children("Popover Description"),
              PopoverClose(h, popover).children("Close")
            )
          )
      }),
    scope
  })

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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("open, below by default", async () => {
    const result = await openCase({})
    expect(result.design).toEqual([])
    // The kit's `sideOffset` is padding inside the positioner (and a margin on the popup, above and to the left
    // of the trigger), it places the positioner from an empty box, and it snaps `left` and `top` to whole pixels.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "444px" is "-356px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "557.578px" is "-721.891px"",
        "div[2] > popover-positioner: inset-inline-start, left "557.547px" is "557px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "82.4375px 48px" is "82.4375px 50px"",
        "div[2] > popover-positioner: transform-origin "82.4453px 48px" is "82.4453px 50px"",
        "div[2] > popover-positioner: --transform-origin "82.50000000000004px -4px" is "82.5px -4px"",
        "div[2] > popover-positioner: box 557.53,260 164.89×96 is 557,256 164.89×100",
        "div[2] > popover-positioner > popover-popup: box 557.53,260 164.89×96 is 557,260 164.89×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 558.53,261 162.89×94 is 558,261 162.89×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 574.53,277 130.89×62 is 574,277 130.89×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 574.53,277 130.89×18 is 574,277 130.89×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 574.53,295 130.89×20 is 574,295 130.89×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 574.53,315 40.91×24 is 574,315 40.91×24",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style --transform-origin "82.50000000000004px -4px" is "82.5px -4px"",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "256px auto auto 557px"",
        "div[2] > popover-positioner: style left "557.547px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-top (absent) is "4px"",
        "div[2] > popover-positioner: style top "260px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("top", async () => {
    const result = await openCase({ popup: { side: "top" }, props: { side: "top" } })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "580px" is "-224px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-inline-end, right "557.578px" is "-721.891px"",
        "div[2] > popover-positioner: inset-inline-start, left "557.547px" is "557px"",
        "div[2] > popover-positioner: padding-block-end, padding-bottom "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "82.4375px 48px" is "82.4375px 50px"",
        "div[2] > popover-positioner: transform-origin "82.4453px 48px" is "82.4453px 50px"",
        "div[2] > popover-positioner: --transform-origin "82.50000000000004px calc(100% + 4px)" is "82.5px calc(100% + 4px)"",
        "div[2] > popover-positioner: box 557.53,124 164.89×96 is 557,124 164.89×100",
        "div[2] > popover-positioner > popover-popup: margin-block-end, margin-bottom "0px" is "4px"",
        "div[2] > popover-positioner > popover-popup: box 557.53,124 164.89×96 is 557,124 164.89×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 558.53,125 162.89×94 is 558,125 162.89×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 574.53,141 130.89×62 is 574,141 130.89×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 574.53,141 130.89×18 is 574,141 130.89×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 574.53,159 130.89×20 is 574,159 130.89×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 574.53,179 40.91×24 is 574,179 40.91×24",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style --transform-origin "82.50000000000004px calc(100% + 4px)" is "82.5px calc(100% + 4px)"",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "124px auto auto 557px"",
        "div[2] > popover-positioner: style left "557.547px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-bottom (absent) is "4px"",
        "div[2] > popover-positioner: style top "124px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > popover-positioner > popover-popup: style margin-bottom (absent) is "4px"",
      ]
    `)
  })

  it("left, aligned to the start", async () => {
    const result = await openCase({ popup: { align: "start", side: "left" }, props: { align: "start", side: "left" } })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "480px" is "-320px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-inline-end, right "702.75px" is "-580.891px"",
        "div[2] > popover-positioner: inset-inline-start, left "412.375px" is "412px"",
        "div[2] > popover-positioner: padding-inline-end, padding-right "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "82.4375px 48px" is "84.4375px 48px"",
        "div[2] > popover-positioner: transform-origin "82.4453px 48px" is "84.4453px 48px"",
        "div[2] > popover-positioner: box 412.36,224 164.89×96 is 412,224 168.89×96",
        "div[2] > popover-positioner > popover-popup: margin-inline-end, margin-right "0px" is "4px"",
        "div[2] > popover-positioner > popover-popup: box 412.36,224 164.89×96 is 412,224 164.89×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 413.36,225 162.89×94 is 413,225 162.89×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 429.36,241 130.89×62 is 429,241 130.89×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 429.36,241 130.89×18 is 429,241 130.89×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 429.36,259 130.89×20 is 429,259 130.89×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 429.36,279 40.91×24 is 429,279 40.91×24",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "224px auto auto 412px"",
        "div[2] > popover-positioner: style left "412.375px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-right (absent) is "4px"",
        "div[2] > popover-positioner: style top "224px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > popover-positioner > popover-popup: style margin-right (absent) is "4px"",
      ]
    `)
  })

  it("right, aligned to the end", async () => {
    const result = await openCase({ popup: { align: "end", side: "right" }, props: { align: "end", side: "right" } })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "544px" is "-256px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-inline-end, right "412.391px" is "-867.891px"",
        "div[2] > popover-positioner: inset-inline-start, left "702.719px" is "699px"",
        "div[2] > popover-positioner: padding-inline-start, padding-left "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "82.4375px 48px" is "84.4375px 48px"",
        "div[2] > popover-positioner: transform-origin "82.4453px 48px" is "84.4453px 48px"",
        "div[2] > popover-positioner: box 702.72,160 164.89×96 is 699,160 168.89×96",
        "div[2] > popover-positioner > popover-popup: box 702.72,160 164.89×96 is 703,160 164.89×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 703.72,161 162.89×94 is 704,161 162.89×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 719.72,177 130.89×62 is 720,177 130.89×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 719.72,177 130.89×18 is 720,177 130.89×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 719.72,195 130.89×20 is 720,195 130.89×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 719.72,215 40.91×24 is 720,215 40.91×24",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "160px auto auto 699px"",
        "div[2] > popover-positioner: style left "702.719px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-left (absent) is "4px"",
        "div[2] > popover-positioner: style top "160px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("bottom, aligned to the start, with offsets and a class", async () => {
    const result = await openCase({
      popup: { align: "start", alignOffset: 6, className: "w-80", sideOffset: 10 },
      props: { align: "start", alignOffset: 6, sideOffset: 10 },
      options: { class: "w-80" }
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "438px" is "-362px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "266px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "372.734px" is "-907px"",
        "div[2] > popover-positioner: inset-inline-start, left "587.266px" is "587px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "10px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "160px 48px" is "160px 53px"",
        "div[2] > popover-positioner: box 587.27,266 320×96 is 587,256 320×106",
        "div[2] > popover-positioner > popover-popup: box 587.27,266 320×96 is 587,266 320×96",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 588.27,267 318×94 is 588,267 318×94",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 604.27,283 286×62 is 604,283 286×62",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-title: box 604.27,283 286×18 is 604,283 286×18",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-description: box 604.27,301 286×20 is 604,301 286×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close: box 604.27,321 40.91×24 is 604,321 40.91×24",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "256px auto auto 587px"",
        "div[2] > popover-positioner: style left "587.266px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-top (absent) is "10px"",
        "div[2] > popover-positioner: style top "266px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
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
        }),
      scope
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset.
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
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "256px auto auto 480px"",
        "div[2] > popover-positioner: style left "479.992px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-top (absent) is "4px"",
        "div[2] > popover-positioner: style top "260px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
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
        }),
      scope
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset.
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
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > popover-close[2]: box 496.98,329 61.2×32 is 497,329 61.2×32",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "256px auto auto 480px"",
        "div[2] > popover-positioner: style left "479.992px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-top (absent) is "4px"",
        "div[2] > popover-positioner: style top "260px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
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
              // Outside the addon, which has a text cursor and can't be selected.
              PopoverPopup(h, popover, {
                element: h.div.attr("aria-label", "Password requirements"),
                tooltipStyle: true
              })?.children(h.p("Min. 8 characters"))
            )
        }),
      scope: ["[data-slot=input-group] input", "[data-slot=popover-trigger]", "[data-slot=popover-positioner]"]
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "576px" is "-228px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-inline-end, right "5.01562px" is "-1274.72px"",
        "div[2] > popover-positioner: inset-inline-start, left "1158.28px" is "1158px"",
        "div[2] > popover-positioner: padding-block-end, padding-bottom "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "58.3594px 13px" is "58.3594px 15px"",
        "div[2] > popover-positioner: --transform-origin "105.85950000000005px calc(100% + 4px)" is "106px calc(100% + 4px)"",
        "div[2] > popover-positioner: box 1158.27,198 116.72×26 is 1158,198 116.72×30",
        "div[2] > popover-positioner > popover-popup: margin-block-end, margin-bottom "0px" is "4px"",
        "div[2] > popover-positioner > popover-popup: transform-origin "105.859px 30px" is "106px 30px"",
        "div[2] > popover-positioner > popover-popup: box 1158.27,198 116.72×26 is 1158,198 116.72×26",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 1159.27,199 114.72×24 is 1159,199 114.72×24",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 1167.27,203 98.72×16 is 1167,203 98.72×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > p: box 1167.27,203 98.72×16 is 1167,203 98.72×16",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > input-group > input-control > input: id "(generated)" is (absent)",
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style --transform-origin "105.85950000000005px calc(100% + 4px)" is "106px calc(100% + 4px)"",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "198px auto auto 1158px"",
        "div[2] > popover-positioner: style left "1158.28px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-bottom (absent) is "4px"",
        "div[2] > popover-positioner: style top "198px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > popover-positioner > popover-popup: style margin-bottom (absent) is "4px"",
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
        ),
      scope: ["[data-slot=popover-trigger]", "#profile", "[data-slot=popover-positioner]"]
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset.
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
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "256px auto auto 547px"",
        "div[2] > popover-positioner: style left "547px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-top (absent) is "4px"",
        "div[2] > popover-positioner: style top "260px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("kept mounted while closed", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover>
            <CossPopoverTrigger render={<CossButton variant="outline" />}>Open Popover</CossPopoverTrigger>
            <CossPopoverPopup portalProps={{ keepMounted: true }}>Content</CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: false, keepMounted: true, ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
              PopoverPopup(h, popover)?.children("Content")
            )
        }),
      scope
    })
    expect(result.design).toEqual([])
    // Both hide it: Base UI parks a closed positioner, transparent, at the corner, and
    // the closed portal of the kit has no box.
    // The kit also makes a closed popup inert.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, inset-inline-start, left, top "0px" is "auto"",
        "div[2] > popover-positioner: opacity "0" is "1"",
        "div[2] > popover-positioner: position "fixed" is "absolute"",
        "div[2] > popover-positioner > popover-popup: interactivity "auto" is "inert"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "auto"",
        "div[2] > popover-positioner: style left "0px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style opacity "0" is (absent)",
        "div[2] > popover-positioner: style position "fixed" is "absolute"",
        "div[2] > popover-positioner: style top "0px" is (absent)",
        "div[2] > popover-positioner > popover-popup: inert (absent) is """,
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("the popup's own attributes and style, another heading, a description with an id", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover open>
            <CossPopoverTrigger>Open</CossPopoverTrigger>
            <CossPopoverPopup id="settings" style={{ maxWidth: "10rem" }}>
              <CossPopoverTitle className="text-base" render={<h3 className="title" />}>Popover Title</CossPopoverTitle>
              <CossPopoverDescription className="mt-1" id="more" title="More">Popover Description</CossPopoverDescription>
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
                PopoverDescription(h, popover, { class: "mt-1", element: h.p.attrs({ id: "more", title: "More" }) })
                  .children("Popover Description"),
                PopoverClose(h, popover, { class: "underline" }).children("Close")
              )
            )
        }),
      scope
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "418px" is "-382px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "256px" is "252px"",
        "div[2] > popover-positioner: inset-inline-end, right "560px" is "-720px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "80px 63px" is "80px 65px"",
        "div[2] > popover-positioner: box 560,256 160×126 is 560,252 160×130",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > popover-trigger: data-dialog-trigger (absent) is "settings"",
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "252px auto auto 560px"",
        "div[2] > popover-positioner: style left "560px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-top (absent) is "4px"",
        "div[2] > popover-positioner: style top "256px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("in a group, with a checkbox group and buttons that are disabled", async () => {
    const occurrences = ["9:00 – 9:30am", "10:00 – 10:30am"]
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossGroup aria-label="Confirm booking">
            <CossButton size="xs">Confirm all</CossButton>
            <CossGroupSeparator className="bg-primary/72" />
            <CossPopover open>
              <CossPopoverTrigger render={<CossButton aria-label="Choose occurrences to confirm" size="icon-xs" />}>
                <CossChevronDownIcon aria-hidden="true" />
              </CossPopoverTrigger>
              <CossPopoverPopup align="end" className="w-84">
                <div className="mb-3">
                  <CossPopoverTitle className="text-sm">Confirm occurrences</CossPopoverTitle>
                  <CossPopoverDescription className="text-xs">2 pending for this booking</CossPopoverDescription>
                </div>
                <CossCheckboxGroup aria-label="Occurrences to confirm" className="gap-0 self-stretch" value={[]}>
                  {occurrences.map((time) => (
                    <CossLabel className="flex w-full gap-2 py-1.5" key={time}>
                      <CossCheckbox value={time} />
                      <span className="tabular-nums">{time}</span>
                      <span className="ms-auto font-normal text-muted-foreground">Wed, Jul 15</span>
                    </CossLabel>
                  ))}
                </CossCheckboxGroup>
                <div className="mt-3 flex justify-end gap-2">
                  <CossPopoverClose disabled render={<CossButton size="xs" variant="ghost" />}>
                    Reject selected
                  </CossPopoverClose>
                  <CossPopoverClose render={<CossButton size="xs" />}>Confirm selected</CossPopoverClose>
                </div>
              </CossPopoverPopup>
            </CossPopover>
          </CossGroup>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, align: "end", ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(frame).children(
              Group(h).attr("aria-label", "Confirm booking").children(
                Button(h, { size: "xs" }).children("Confirm all"),
                GroupSeparator(h, { class: "bg-primary/72" }),
                Button(h, { element: PopoverTrigger(h, popover), size: "icon-xs" })
                  .attr("aria-label", "Choose occurrences to confirm")
                  .children(ChevronDownIcon(h).attr("aria-hidden", "true"))
              ),
              PopoverPopup(h, popover, { class: "w-84" })?.children(
                h.div.class("mb-3").children(
                  PopoverTitle(h, popover, { class: "text-sm" }).children("Confirm occurrences"),
                  PopoverDescription(h, popover, { class: "text-xs" }).children("2 pending for this booking")
                ),
                CheckboxGroup(h, {
                  props: { value: [] },
                  onEmit: () => undefined,
                  view: (checkboxGroup) =>
                    CheckboxGroupRoot(h, checkboxGroup, { class: "gap-0 self-stretch" })
                      .attr("aria-label", "Occurrences to confirm")
                      .children(
                        occurrences.map((time) =>
                          Label(h, { class: "flex w-full gap-2 py-1.5" }).children(
                            Checkbox(h, { key: time, props: { value: time } }),
                            h.span.class("tabular-nums").children(time),
                            h.span.class("ms-auto font-normal text-muted-foreground").children("Wed, Jul 15")
                          )
                        )
                      )
                }),
                h.div.class("mt-3 flex justify-end gap-2").children(
                  Button(h, { disabled: true, element: PopoverClose(h, popover), size: "xs", variant: "ghost" })
                    .children("Reject selected"),
                  Button(h, { element: PopoverClose(h, popover), size: "xs" }).children("Confirm selected")
                )
              )
            )
        }),
      scope: ["[data-slot=popover-positioner]"]
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and whole-pixel placement. The checkboxes are the kit's
    // <button> where Base UI draws a <span>, with the browser's button defaults.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "370px" is "-430px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "256px" is "252px"",
        "div[2] > popover-positioner: inset-inline-end, right "588.625px" is "-691px"",
        "div[2] > popover-positioner: inset-inline-start, left "355.375px" is "355px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "168px 87px" is "168px 89px"",
        "div[2] > popover-positioner: box 355.38,256 336×174 is 355,252 336×178",
        "div[2] > popover-positioner > popover-popup: box 355.38,256 336×174 is 355,256 336×174",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 356.38,257 334×172 is 356,257 334×172",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 372.38,273 302×140 is 372,273 302×140",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[1]: box 372.38,273 302×36 is 372,273 302×36",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[1] > popover-title: box 372.38,273 302×20 is 372,273 302×20",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[1] > popover-description: box 372.38,293 302×16 is 372,293 302×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2]: box 372.38,321 302×56 is 372,321 302×56",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1]: box 372.38,321 302×28 is 372,321 302×28",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: appearance "none" is "button"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: text-align "start" is "center"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: box 372.38,327 16×16 is 372,327 16×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > span[1]: box 396.38,327 97.3×16 is 396,327 97.3×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > span[2]: box 600.14,327 74.23×16 is 599.77,327 74.23×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2]: box 372.38,349 302×28 is 372,349 302×28",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: appearance "none" is "button"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: text-align "start" is "center"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: box 372.38,355 16×16 is 372,355 16×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > span[1]: box 396.38,355 115.02×16 is 396,355 115.02×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > span[2]: box 600.14,355 74.23×16 is 599.77,355 74.23×16",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[3]: box 372.38,389 302×24 is 372,389 302×24",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[3] > popover-close[1]: box 446.13,389 105.16×24 is 445.75,389 105.16×24",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[3] > popover-close[2]: box 559.28,389 115.09×24 is 558.91,389 115.09×24",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "252px auto auto 355px"",
        "div[2] > popover-positioner: style left "355.375px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-top (absent) is "4px"",
        "div[2] > popover-positioner: style top "256px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1]: id "(generated)" is (absent)",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: tag <span> is <button>",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: style cursor (absent) is "inherit"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: tabindex "0" is (absent)",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[1] > checkbox: type (absent) is "button"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2]: id "(generated)" is (absent)",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: tag <span> is <button>",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: style cursor (absent) is "inherit"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: tabindex "0" is (absent)",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > div[2] > label[2] > checkbox: type (absent) is "button"",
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
        }),
      scope
    })
    expect(result.design).toEqual([])
    // As "open, below by default": the kit's padding offset and whole-pixel placement.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "498px" is "-302px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "260px" is "256px"",
        "div[2] > popover-positioner: inset-inline-end, right "590.953px" is "-689.109px"",
        "div[2] > popover-positioner: inset-inline-start, left "590.945px" is "591px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin "49.0469px 21px" is "49.0469px 23px"",
        "div[2] > popover-positioner: transform-origin "49.0547px 21px" is "49.0547px 23px"",
        "div[2] > popover-positioner: --transform-origin "49.00000000000003px -4px" is "49px -4px"",
        "div[2] > popover-positioner: box 590.94,260 98.11×42 is 591,256 98.11×46",
        "div[2] > popover-positioner > popover-popup: box 590.94,260 98.11×42 is 591,260 98.11×42",
        "div[2] > popover-positioner > popover-popup > popover-viewport: box 591.94,261 96.11×40 is 592,261 96.11×40",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div: box 599.94,269 80.11×24 is 600,269 80.11×24",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar: box 599.94,269 80.11×24 is 600,269 80.11×24",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: id (absent) is "(generated)"",
        "div[2] > popover-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > popover-positioner: style --transform-origin "49.00000000000003px -4px" is "49px -4px"",
        "div[2] > popover-positioner: style box-sizing (absent) is "content-box"",
        "div[2] > popover-positioner: style inset (absent) is "256px auto auto 591px"",
        "div[2] > popover-positioner: style left "590.945px" is (absent)",
        "div[2] > popover-positioner: style margin (absent) is "0px"",
        "div[2] > popover-positioner: style padding-top (absent) is "4px"",
        "div[2] > popover-positioner: style top "260px" is (absent)",
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("has the text styles it has in the reference, where it is a child of <body>, in a styled container", async () => {
    const styled = `${frame} text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums`
    const text = "A paragraph that is long enough to wrap in the popup, unless the container's styles reach it."
    const result = await parity({
      reference: (
        <div className={styled}>
          <CossPopover open>
            <CossPopoverTrigger className="w-32">Open</CossPopoverTrigger>
            <CossPopoverPopup className="w-80">
              <CossPopoverTitle>Title</CossPopoverTitle>
              <CossPopoverDescription>{text}</CossPopoverDescription>
              <p>{text}</p>
              <CossPopoverClose>Close</CossPopoverClose>
            </CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, ...popoverDefaults },
          onEmit: ignore,
          view: (popover) =>
            h.div.class(styled).children(
              PopoverTrigger(h, popover, { class: "w-32" }).children("Open"),
              PopoverPopup(h, popover, { class: "w-80" })?.children(
                PopoverTitle(h, popover).children("Title"),
                PopoverDescription(h, popover).children(text),
                h.p.children(text),
                PopoverClose(h, popover).children("Close")
              )
            )
        }),
      scope: "[data-slot=popover-popup]"
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })
})
