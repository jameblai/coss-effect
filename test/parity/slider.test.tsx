import { MinusIcon, PlusIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { InputGroup, InputGroupAddon, InputGroupText } from "#ui/input-group"
import { Label } from "#ui/label"
import { NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { Slider, SliderValue } from "#ui/slider"
import { DirectionProvider as BaseDirectionProvider } from "@base-ui/react/direction-provider"
import { Button as CossButton } from "@coss/ui/components/button"
import { Field as CossField, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Fieldset as CossFieldset, FieldsetLegend as CossFieldsetLegend } from "@coss/ui/components/fieldset"
import {
  InputGroup as CossInputGroup,
  InputGroupAddon as CossInputGroupAddon,
  InputGroupText as CossInputGroupText
} from "@coss/ui/components/input-group"
import { Label as CossLabel } from "@coss/ui/components/label"
import {
  NumberField as CossNumberField,
  NumberFieldGroup as CossNumberFieldGroup,
  NumberFieldInput as CossNumberFieldInput
} from "@coss/ui/components/number-field"
import { Slider as CossSlider, SliderValue as CossSliderValue } from "@coss/ui/components/slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Fieldset, NumberField } from "effect/ui/kit"
import { MinusIcon as LucideMinusIcon, PlusIcon as LucidePlusIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { parity, type ParityResult } from "../support/parity.tsx"

const mouse = (type: "mouseMoved" | "mousePressed" | "mouseReleased", x: number, y: number): Promise<unknown> =>
  cdp().send("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    button: type === "mouseMoved" ? "none" : "left",
    buttons: type === "mousePressed" ? 1 : 0,
    clickCount: type === "mouseMoved" ? 0 : 1
  })

/** Presses the first thumb and keeps the button down, having let go of the other side's. */
const holdThumb = async (body: HTMLElement) => {
  await mouse("mouseReleased", 2, 700)
  const rect = body.querySelector("[data-slot=slider-thumb]")!.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  await mouse("mouseMoved", x, y)
  await mouse("mousePressed", x, y)
  await expect.poll(() => body.querySelector("[data-slot=slider-thumb]")!.hasAttribute("data-dragging")).toBe(true)
}

/** Holds the first thumb and drags it to a place along the control, in steps, without letting go. */
const dragThumbTo = (share: number, vertical = false) => async (body: HTMLElement) => {
  await holdThumb(body)
  const control = body.querySelector("[data-slot=slider-control]")!.getBoundingClientRect()
  for (const at of [0.4, 0.6, share]) {
    const x = vertical ? control.left + control.width / 2 : control.left + at * control.width
    const y = vertical ? control.bottom - at * control.height : control.top + control.height / 2
    await cdp().send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "left", buttons: 1 })
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
}

const VolumeMessage = UiSchema.TaggedEnum({ MovedVolume: { value: Schema.Number } })

/** A slider on a 176px control that keeps what a drag moves it to. */
const VolumeSlider = Html.component({
  name: "VolumeSlider",
  props: Schema.Struct({ orientation: Schema.Literals(["horizontal", "vertical"]) }),
  model: Schema.Struct({ volume: Schema.Number }),
  message: VolumeMessage
}).make({
  init: () => ({ volume: 25 }),
  update: { MovedVolume: ($, { value }) => $.evolve({ volume: value }) },
  view: (h, model) =>
    h.div.class("size-44").children(
      Slider(h, {
        props: { orientation: h.props.orientation, value: model.volume },
        getAriaLabel: () => "Volume",
        onEmit: { Moved: ({ value }) => typeof value === "number" ? VolumeMessage.MovedVolume({ value }) : undefined }
      })
    )
})

const ignoreNumber = { Updated: () => undefined, Committed: () => undefined }

interface NumberInput {
  readonly label: string
  readonly value: number
  readonly min: number
  readonly max: number
  readonly class: string
}

/** The small number field the docs put beside a slider, drawn on its group. */
const CossNumberInput = (props: NumberInput) => (
  <CossNumberField
    className={props.class}
    max={props.max}
    min={props.min}
    render={<CossNumberFieldGroup />}
    size="sm"
    value={props.value}
  >
    <CossNumberFieldInput aria-label={props.label} />
  </CossNumberField>
)
const NumberInput = (h: Html.H<never>, props: NumberInput) =>
  NumberField(h, {
    key: props.label,
    props: { value: props.value, min: props.min, max: props.max },
    onEmit: ignoreNumber,
    view: (numberField) =>
      NumberFieldRoot(h, numberField, { class: props.class, group: true, size: "sm" }).children(
        NumberFieldInput(h, numberField).attr("aria-label", props.label)
      )
  })

const axes = [{ axis: "X", value: -2 }, { axis: "Y", value: 4 }]
const bars = [
  { share: 0.25, selected: false },
  { share: 1, selected: true },
  { share: 0.5, selected: true },
  { share: 0.75, selected: false }
]

const rangeLabel = (index: number) => (index === 0 ? "Minimum value" : "Maximum value")

// Every line of `rendered` below is how a part is placed. No box of a thumb is among them, and the only boxes of a
// fill are those under a thumb held at an end, where it ends 2px further or shorter, out of sight. The reference has
// inline styles over the whole control, the port a control padded by half a thumb, so:
// - `slider-control` has that padding inside the same box, and `slider-track`, which draws only its `::before`, is
//   narrower by it. The `::before`, the rail, is drawn back out by as much.
// - `slider-indicator` and `slider-thumb` count their insets from the narrower track. The reference's variables
//   (`--position`, `--start-position`, `--relative-size`) are the kit's under other names, and a class moves the
//   thumb by half its size where the reference has an inline `translate`. The thumb's `transform-origin` keeps it
//   inside the control while it is held and larger, where the reference moves it: at rest it does nothing.
// - the raised thumb of a range has `z-index: 1`, not `2`: it is over the other one all the same.
// - the `input` is the kit's, hidden with other CSS.
describe("slider", () => {
  afterEach(async () => {
    await mouse("mouseReleased", 2, 700)
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("one thumb", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={50} getAriaLabel={() => "Value"} />,
      effect: (h) => Slider(h, { props: { value: 50 }, getAriaLabel: () => "Value" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "630px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: inset-inline-end, right "624px" is "616px"",
        "div > slider-control > slider-track > slider-thumb: inset-inline-start, left "640px" is "632px"",
        "div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb > input: box 633,-5 14×14 is 632,-6 14×14",
      ]
    `)
  })

  it("at the ends", async () => {
    const result = await parity({
      reference: (
        <div className="flex flex-col gap-4">
          <CossSlider defaultValue={0} getAriaLabel={() => "Low"} />
          <CossSlider defaultValue={100} getAriaLabel={() => "High"} />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col gap-4").children(
          Slider(h, { key: "low", props: { value: 0 }, getAriaLabel: () => "Low" }),
          Slider(h, { key: "high", props: { value: 100 }, getAriaLabel: () => "High" })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div[1] > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div[1] > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > div[1] > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > div[1] > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div[1] > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > div[1] > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "1262px"",
        "div > div[1] > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > div[1] > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div[1] > slider-control > slider-track > slider-indicator: --start-position "0.625%" is undefined",
        "div > div[1] > slider-control > slider-track > slider-thumb: inset-inline-end, right "1256px" is "1248px"",
        "div > div[1] > slider-control > slider-track > slider-thumb: inset-inline-start, left "8px" is "0px"",
        "div > div[1] > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "0px 8px"",
        "div > div[1] > slider-control > slider-track > slider-thumb: --position "0.625%" is undefined",
        "div > div[1] > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: box 1,-5 14×14 is 0,-6 14×14",
        "div > div[2] > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div[2] > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > div[2] > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > div[2] > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div[2] > slider-control > slider-track: box 0,20 1280×4 is 8,20 1264×4",
        "div > div[2] > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "-2px"",
        "div > div[2] > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > div[2] > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div[2] > slider-control > slider-track > slider-indicator: --start-position "99.375%" is undefined",
        "div > div[2] > slider-control > slider-track > slider-thumb: inset-inline-end, right "-8px" is "-16px"",
        "div > div[2] > slider-control > slider-track > slider-thumb: inset-inline-start, left "1272px" is "1264px"",
        "div > div[2] > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "16px 8px"",
        "div > div[2] > slider-control > slider-track > slider-thumb: --position "99.375%" is undefined",
        "div > div[2] > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: box 1265,15 14×14 is 1264,14 14×14",
      ]
    `)
  })

  it("a label row with the value", async () => {
    const result = await parity({
      reference: (
        <CossSlider aria-label="Opacity" defaultValue={50}>
          <div className="mb-2 flex items-center justify-between gap-1">
            <span className="font-medium text-sm">Opacity</span>
            <CossSliderValue />
          </div>
        </CossSlider>
      ),
      effect: (h) =>
        Slider(h, {
          props: { value: 50 },
          element: h.div.attr("aria-label", "Opacity"),
          children: (slider) => [
            h.div.class("mb-2 flex items-center justify-between gap-1").children(
              h.span.class("font-medium text-sm").children("Opacity"),
              SliderValue(h, slider)
            )
          ]
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,28 1280×4 is 8,28 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "630px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: inset-inline-end, right "624px" is "616px"",
        "div > slider-control > slider-track > slider-thumb: inset-inline-start, left "640px" is "632px"",
        "div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb > input: box 633,23 14×14 is 632,22 14×14",
      ]
    `)
  })

  it("in a field, named by its label", async () => {
    const result = await parity({
      reference: (
        <CossField>
          <CossSlider defaultValue={50}>
            <div className="mb-2 flex items-center justify-between gap-1">
              <CossFieldLabel className="font-medium text-sm">Opacity</CossFieldLabel>
              <CossSliderValue />
            </div>
          </CossSlider>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          view: (field) =>
            FieldRoot(h, field).children(
              Slider(h, {
                props: { value: 50 },
                input: () => field.control(h.input),
                children: (slider) => [
                  h.div.class("mb-2 flex items-center justify-between gap-1").children(
                    FieldLabel(h, field, { class: "font-medium text-sm" }).children("Opacity"),
                    SliderValue(h, slider)
                  )
                ]
              })
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "field > div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "field > div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "field > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "field > div > slider-control > slider-track: box 0,28 1280×4 is 8,28 1264×4",
        "field > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "630px"",
        "field > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "field > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "field > div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "field > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "624px" is "616px"",
        "field > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "640px" is "632px"",
        "field > div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
        "field > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "field > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "field > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "field > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "field > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "field > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "field > div > slider-control > slider-track > slider-thumb > input: box 633,23 14×14 is 632,22 14×14",
      ]
    `)
  })

  it("children beside the track, as in a grid", async () => {
    const result = await parity({
      reference: (
        <div className="*:grid *:grid-cols-[auto_1fr_auto] *:items-center *:gap-x-2">
          <CossSlider aria-label="Volume slider" value={25}>
            <div className="col-span-3 mb-2 flex items-center justify-between gap-1">
              <span>Volume</span>
              <CossSliderValue className="text-muted-foreground" />
            </div>
            <span aria-hidden="true" className="text-2xl">-</span>
            <span aria-hidden="true" className="order-1 text-2xl">+</span>
          </CossSlider>
        </div>
      ),
      effect: (h) =>
        h.div.class("*:grid *:grid-cols-[auto_1fr_auto] *:items-center *:gap-x-2").children(
          Slider(h, {
            props: { value: 25 },
            element: h.div.attr("aria-label", "Volume slider"),
            children: (slider) => [
              h.div.class("col-span-3 mb-2 flex items-center justify-between gap-1").children(
                h.span.children("Volume"),
                SliderValue(h, slider, { class: "text-muted-foreground" })
              ),
              h.span.class("text-2xl").attr("aria-hidden", "true").children("-"),
              h.span.class("order-1 text-2xl").attr("aria-hidden", "true").children("+")
            ]
          })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div > slider-control > slider-track: inline-size, width "1241.98px" is "1225.98px"",
        "div > div > slider-control > slider-track: perspective-origin "620.984px 2px" is "612.984px 2px"",
        "div > div > slider-control > slider-track: transform-origin "620.992px 2px" is "612.992px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 16,46 1241.98×4 is 24,46 1225.98×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "917.5px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "25.32206524337313%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "911.5px" is "903.5px"",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "314.484px" is "306.484px"",
        "div > div > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "4px 8px"",
        "div > div > slider-control > slider-track > slider-thumb: --position "25.32206524337313%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb > input: box 323.48,41 14×14 is 322.48,40 14×14",
      ]
    `)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={50} disabled />,
      effect: (h) => Slider(h, { props: { value: 50, disabled: true } })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "630px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: inset-inline-end, right "624px" is "616px"",
        "div > slider-control > slider-track > slider-thumb: inset-inline-start, left "640px" is "632px"",
        "div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb > input: box 633,-5 14×14 is 632,-6 14×14",
      ]
    `)
  })

  it("min, max and step", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={15} getAriaLabel={() => "Storage size in GB"} max={35} min={5} step={5} />,
      effect: (h) =>
        Slider(h, { props: { value: 15, min: 5, max: 35, step: 5 }, getAriaLabel: () => "Storage size in GB" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "840.672px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --start-position "33.54166666666667%" is undefined",
        "div > slider-control > slider-track > slider-thumb: inset-inline-end, right "834.672px" is "826.672px"",
        "div > slider-control > slider-track > slider-thumb: inset-inline-start, left "429.328px" is "421.328px"",
        "div > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "5.33328px 8px"",
        "div > slider-control > slider-track > slider-thumb: --position "33.54166666666667%" is undefined",
        "div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb > input: box 422.33,-5 14×14 is 421.33,-6 14×14",
      ]
    `)
  })

  it("range", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={[25, 75]} getAriaLabel={rangeLabel} />,
      effect: (h) => Slider(h, { props: { value: [25, 75] }, getAriaLabel: rangeLabel })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-324px" is "314px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "324px" is "316px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --relative-size "49.375%" is undefined",
        "div > slider-control > slider-track > slider-indicator: --start-position "25.3125%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "940px" is "932px"",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "324px" is "316px"",
        "div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "4px 8px"",
        "div > slider-control > slider-track > slider-thumb[1]: --position "25.3125%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[1] > input: box 317,-5 14×14 is 316,-6 14×14",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "308px" is "300px"",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "956px" is "948px"",
        "div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "12px 8px"",
        "div > slider-control > slider-track > slider-thumb[2]: --position "74.6875%" is undefined",
        "div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[2] > input: box 949,-5 14×14 is 948,-6 14×14",
      ]
    `)
  })

  it("range with a class and the value", async () => {
    const result = await parity({
      reference: (
        <CossSlider
          className="*:min-w-0!"
          getAriaLabel={(index) => (index === 0 ? "Minimum price" : "Maximum price")}
          max={1240}
          min={5}
          value={[200, 1240]}
        >
          <CossSliderValue />
        </CossSlider>
      ),
      effect: (h) =>
        Slider(h, {
          class: "*:min-w-0!",
          props: { value: [200, 1240], min: 5, max: 1240 },
          getAriaLabel: (index) => (index === 0 ? "Minimum price" : "Maximum price"),
          children: (slider) => [SliderValue(h, slider)]
        })
    })
    expect(result.pixels).toEqual([])
    // The fill is a hundredth of a pixel wider too: the kit writes a percentage to 3 decimals.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,20 1280×4 is 8,20 1264×4",
        "div > slider-control > slider-track > slider-indicator: inline-size, width "1064.41px" is "1064.42px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-207.578px" is "-1.98438px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "207.578px" is "199.562px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: transform-origin "532.203px 2px" is "532.211px 2px"",
        "div > slider-control > slider-track > slider-indicator: --relative-size "83.15789473684211%" is undefined",
        "div > slider-control > slider-track > slider-indicator: --start-position "16.217105263157894%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "1056.42px" is "1048.44px"",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "207.578px" is "199.562px"",
        "div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "2.52624px 8px"",
        "div > slider-control > slider-track > slider-thumb[1]: --position "16.217105263157894%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[1] > input: box 200.58,15 14×14 is 199.56,14 14×14",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "-8px" is "-16px"",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "1272px" is "1264px"",
        "div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "16px 8px"",
        "div > slider-control > slider-track > slider-thumb[2]: --position "99.375%" is undefined",
        "div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[2] > input: box 1265,15 14×14 is 1264,14 14×14",
      ]
    `)
  })

  it("three thumbs", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={[20, 50, 80]} getAriaLabel={(index) => `Value ${index + 1}`} />,
      effect: (h) => Slider(h, { props: { value: [20, 50, 80] }, getAriaLabel: (index) => `Value ${index + 1}` }),
      // The inputs are pinned in the other cases: with all three the list is over 40 lines.
      remove: { reference: ["[data-slot=slider-thumb] > input"], effect: ["[data-slot=slider-thumb] > input"] }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-260.797px" is "250.812px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "260.797px" is "252.797px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --relative-size "59.25%" is undefined",
        "div > slider-control > slider-track > slider-indicator: --start-position "20.375%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "1003.2px" is "995.203px"",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "260.797px" is "252.797px"",
        "div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "3.2px 8px"",
        "div > slider-control > slider-track > slider-thumb[1]: --position "20.375%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "624px" is "616px"",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "640px" is "632px"",
        "div > slider-control > slider-track > slider-thumb[2]: --position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[3]: inset-inline-end, right "244.812px" is "236.812px"",
        "div > slider-control > slider-track > slider-thumb[3]: inset-inline-start, left "1019.19px" is "1011.19px"",
        "div > slider-control > slider-track > slider-thumb[3]: transform-origin "8px 8px" is "12.8px 8px"",
        "div > slider-control > slider-track > slider-thumb[3]: --position "79.625%" is undefined",
        "div > slider-control > slider-track > slider-thumb[3]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
      ]
    `)
  })

  it("vertical", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={50} getAriaLabel={() => "Value"} orientation="vertical" />,
      effect: (h) => Slider(h, { props: { value: 50, orientation: "vertical" }, getAriaLabel: () => "Value" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-block-end, padding-block-start, padding-bottom, padding-top "0px" is "8px"",
        "div > slider-control > slider-track: block-size, height "176px" is "160px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "2px 88px" is "2px 80px"",
        "div > slider-control > slider-track::before: bottom, inset-block-end, inset-block-start, top "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 4×176 is 0,8 4×160",
        "div > slider-control > slider-track > slider-indicator: bottom, inset-block-end "0px" is "-8px"",
        "div > slider-control > slider-track > slider-indicator: inset-block-start, top "86px" is "78px"",
        "div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: bottom, inset-block-end "88px" is "80px"",
        "div > slider-control > slider-track > slider-thumb: inset-block-start, top "72px" is "64px"",
        "div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb > input: box -5,81 14×14 is -6,80 14×14",
      ]
    `)
  })

  it("vertical range", async () => {
    const result = await parity({
      reference: (
        <div className="flex h-40 items-center justify-center">
          <CossSlider defaultValue={[25, 75]} getAriaLabel={rangeLabel} orientation="vertical" />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex h-40 items-center justify-center").children(
          Slider(h, { props: { value: [25, 75], orientation: "vertical" }, getAriaLabel: rangeLabel })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-block-end, padding-block-start, padding-bottom, padding-top "0px" is "8px"",
        "div > div > slider-control > slider-track: block-size, height "176px" is "160px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "2px 88px" is "2px 80px"",
        "div > div > slider-control > slider-track::before: bottom, inset-block-end, inset-block-start, top "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 638,-8 4×176 is 638,0 4×160",
        "div > div > slider-control > slider-track > slider-indicator: bottom, inset-block-end "48px" is "40px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-block-start, top "46px" is "38px"",
        "div > div > slider-control > slider-track > slider-indicator: --relative-size "45.45454545454547%" is undefined",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "27.27272727272727%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: bottom, inset-block-end "48px" is "40px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-block-start, top "112px" is "104px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "8px 12px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --position "27.27272727272727%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: box 633,113 14×14 is 632,112 14×14",
        "div > div > slider-control > slider-track > slider-thumb[2]: bottom, inset-block-end "128px" is "120px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-block-start, top "32px" is "24px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "8px 4px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --position "72.72727272727273%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: box 633,33 14×14 is 632,32 14×14",
      ]
    `)
  })

  it("vertical, below zero", async () => {
    const bands = [{ label: "60 Hz", value: 2 }, { label: "4k", value: -3 }]
    const result = await parity({
      reference: (
        <div className="flex h-48 justify-center gap-8">
          {bands.map((band) => (
            <CossSlider
              defaultValue={band.value}
              getAriaLabel={() => band.label}
              key={band.label}
              max={5}
              min={-5}
              orientation="vertical"
            />
          ))}
        </div>
      ),
      effect: (h) =>
        h.div.class("flex h-48 justify-center gap-8").children(
          bands.map((band) =>
            Slider(h, {
              key: band.label,
              props: { value: band.value, min: -5, max: 5, orientation: "vertical" },
              getAriaLabel: () => band.label
            })
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div[1] > slider-control: padding-block-end, padding-block-start, padding-bottom, padding-top "0px" is "8px"",
        "div > div[1] > slider-control > slider-track: block-size, height "192px" is "176px"",
        "div > div[1] > slider-control > slider-track: perspective-origin, transform-origin "2px 96px" is "2px 88px"",
        "div > div[1] > slider-control > slider-track::before: bottom, inset-block-end, inset-block-start, top "2px" is "-6px"",
        "div > div[1] > slider-control > slider-track: box 620,0 4×192 is 620,8 4×176",
        "div > div[1] > slider-control > slider-track > slider-indicator: bottom, inset-block-end "0px" is "-8px"",
        "div > div[1] > slider-control > slider-track > slider-indicator: inset-block-start, top "58.8125px" is "50.8125px"",
        "div > div[1] > slider-control > slider-track > slider-indicator: --start-position "68.33333333333333%" is undefined",
        "div > div[1] > slider-control > slider-track > slider-thumb: bottom, inset-block-end "131.188px" is "123.188px"",
        "div > div[1] > slider-control > slider-track > slider-thumb: inset-block-start, top "44.8125px" is "36.8125px"",
        "div > div[1] > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "8px 4.8px"",
        "div > div[1] > slider-control > slider-track > slider-thumb: --position "68.33333333333333%" is undefined",
        "div > div[1] > slider-control > slider-track > slider-thumb: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div[1] > slider-control > slider-track > slider-thumb: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div[1] > slider-control > slider-track > slider-thumb > input: box 615,53.81 14×14 is 614,52.81 14×14",
        "div > div[2] > slider-control: padding-block-end, padding-block-start, padding-bottom, padding-top "0px" is "8px"",
        "div > div[2] > slider-control > slider-track: block-size, height "192px" is "176px"",
        "div > div[2] > slider-control > slider-track: perspective-origin, transform-origin "2px 96px" is "2px 88px"",
        "div > div[2] > slider-control > slider-track::before: bottom, inset-block-end, inset-block-start, top "2px" is "-6px"",
        "div > div[2] > slider-control > slider-track: box 656,0 4×192 is 656,8 4×176",
        "div > div[2] > slider-control > slider-track > slider-indicator: bottom, inset-block-end "0px" is "-8px"",
        "div > div[2] > slider-control > slider-track > slider-indicator: inset-block-start, top "146.812px" is "138.812px"",
        "div > div[2] > slider-control > slider-track > slider-indicator: --start-position "22.5%" is undefined",
        "div > div[2] > slider-control > slider-track > slider-thumb: bottom, inset-block-end "43.1875px" is "35.1875px"",
        "div > div[2] > slider-control > slider-track > slider-thumb: inset-block-start, top "132.812px" is "124.812px"",
        "div > div[2] > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "8px 12.8px"",
        "div > div[2] > slider-control > slider-track > slider-thumb: --position "22.5%" is undefined",
        "div > div[2] > slider-control > slider-track > slider-thumb: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div[2] > slider-control > slider-track > slider-thumb: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div[2] > slider-control > slider-track > slider-thumb > input: box 651,141.81 14×14 is 650,140.81 14×14",
      ]
    `)
  })

  it("right to left", async () => {
    const result = await parity({
      reference: (
        <BaseDirectionProvider direction="rtl">
          <div dir="rtl">
            <CossSlider defaultValue={[20, 60]} getAriaLabel={rangeLabel} />
          </div>
        </BaseDirectionProvider>
      ),
      effect: (h) =>
        h.div.attr("dir", "rtl").children(Slider(h, { props: { value: [20, 60] }, getAriaLabel: rangeLabel }))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, left "-260.797px" is "503.609px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, right "260.797px" is "252.797px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --relative-size "39.5%" is undefined",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "20.375%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, left "1003.2px" is "1011.19px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, right "260.797px" is "236.812px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "12.8px 8px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: translate "50% -50%" is "-50% -50%"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --position "20.375%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, left "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: box 1012.2,-5 14×14 is 1013.19,-6 14×14",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, left "497.609px" is "505.594px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, right "766.391px" is "742.406px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "6.4px 8px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: translate "50% -50%" is "-50% -50%"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --position "59.875%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, left "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: box 506.61,-5 14×14 is 507.59,-6 14×14",
      ]
    `)
  })

  it("right to left, a thumb at each end", async () => {
    const result = await parity({
      reference: (
        <BaseDirectionProvider direction="rtl">
          <div dir="rtl">
            <CossSlider defaultValue={[0, 100]} getAriaLabel={rangeLabel} />
          </div>
        </BaseDirectionProvider>
      ),
      effect: (h) =>
        h.div.attr("dir", "rtl").children(Slider(h, { props: { value: [0, 100] }, getAriaLabel: rangeLabel }))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, left "-8px" is "-2px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, right "8px" is "0px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --relative-size "98.75%" is undefined",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "0.625%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, left "1256px" is "1264px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, right "8px" is "-16px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "16px 8px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: translate "50% -50%" is "-50% -50%"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --position "0.625%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, left "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: box 1265,-5 14×14 is 1266,-6 14×14",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, left "-8px" is "0px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, right "1272px" is "1248px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "0px 8px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: translate "50% -50%" is "-50% -50%"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --position "99.375%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, left "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: box 1,-5 14×14 is 2,-6 14×14",
      ]
    `)
  })

  it("right to left, one thumb", async () => {
    const result = await parity({
      reference: (
        <BaseDirectionProvider direction="rtl">
          <div dir="rtl">
            <CossSlider defaultValue={30} getAriaLabel={rangeLabel} />
          </div>
        </BaseDirectionProvider>
      ),
      effect: (h) => h.div.attr("dir", "rtl").children(Slider(h, { props: { value: 30 }, getAriaLabel: rangeLabel }))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, left "0px" is "882.812px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, right "0px" is "-8px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "30.25%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-end, left "876.812px" is "884.797px"",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-start, right "387.188px" is "363.203px"",
        "div > div > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "11.2px 8px"",
        "div > div > slider-control > slider-track > slider-thumb: translate "50% -50%" is "-50% -50%"",
        "div > div > slider-control > slider-track > slider-thumb: --position "30.25%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, left "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb > input: box 885.81,-5 14×14 is 886.8,-6 14×14",
      ]
    `)
  })

  it("vertical, right to left", async () => {
    const result = await parity({
      reference: (
        <BaseDirectionProvider direction="rtl">
          <div dir="rtl">
            <CossSlider defaultValue={[20, 60]} getAriaLabel={rangeLabel} orientation="vertical" />
          </div>
        </BaseDirectionProvider>
      ),
      effect: (h) =>
        h.div.attr("dir", "rtl").children(
          Slider(h, { props: { value: [20, 60], orientation: "vertical" }, getAriaLabel: rangeLabel })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-block-end, padding-block-start, padding-bottom, padding-top "0px" is "8px"",
        "div > div > slider-control > slider-track: block-size, height "176px" is "160px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "2px 88px" is "2px 80px"",
        "div > div > slider-control > slider-track::before: bottom, inset-block-end, inset-block-start, top "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 1276,0 4×176 is 1276,8 4×160",
        "div > div > slider-control > slider-track > slider-indicator: bottom, inset-block-end "40px" is "32px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-block-start, top "70px" is "62px"",
        "div > div > slider-control > slider-track > slider-indicator: --relative-size "36.36363636363637%" is undefined",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "22.727272727272727%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: bottom, inset-block-end "40px" is "32px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-block-start, top "120px" is "112px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "8px 12.8px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --position "22.727272727272727%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-start, inset-inline-start, left "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: writing-mode, -webkit-writing-mode "vertical-rl" is "vertical-lr"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: box 1271,129 14×14 is 1272,128 14×14",
        "div > div > slider-control > slider-track > slider-thumb[2]: bottom, inset-block-end "104px" is "96px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-block-start, top "56px" is "48px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "8px 6.4px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --position "59.09090909090909%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-start, inset-inline-start, left "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: writing-mode, -webkit-writing-mode "vertical-rl" is "vertical-lr"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: box 1271,65 14×14 is 1272,64 14×14",
      ]
    `)
  })

  it("a thumb focused from the keyboard", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={[25, 75]} getAriaLabel={rangeLabel} />,
      effect: (h) => Slider(h, { props: { value: [25, 75] }, getAriaLabel: rangeLabel }),
      interact: () => userEvent.keyboard("{Tab}")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-324px" is "314px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "324px" is "316px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --relative-size "49.375%" is undefined",
        "div > slider-control > slider-track > slider-indicator: --start-position "25.3125%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "940px" is "932px"",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "324px" is "316px"",
        "div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "4px 8px"",
        "div > slider-control > slider-track > slider-thumb[1]: z-index "2" is "1"",
        "div > slider-control > slider-track > slider-thumb[1]: --position "25.3125%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[1] > input: box 317,-5 14×14 is 316,-6 14×14",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "308px" is "300px"",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "956px" is "948px"",
        "div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "12px 8px"",
        "div > slider-control > slider-track > slider-thumb[2]: --position "74.6875%" is undefined",
        "div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[2] > input: box 949,-5 14×14 is 948,-6 14×14",
      ]
    `)
  })

  it("thumbs that overlap, the first one focused", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={[50, 50.5]} getAriaLabel={rangeLabel} step={0.5} />,
      effect: (h) => Slider(h, { props: { value: [50, 50.5], step: 0.5 }, getAriaLabel: rangeLabel }),
      interact: () => userEvent.keyboard("{Tab}")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-640px" is "623.688px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "640px" is "632px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --relative-size "0.4937500000000057%" is undefined",
        "div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "624px" is "616px"",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "640px" is "632px"",
        "div > slider-control > slider-track > slider-thumb[1]: z-index "2" is "1"",
        "div > slider-control > slider-track > slider-thumb[1]: --position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[1] > input: box 633,-5 14×14 is 632,-6 14×14",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "617.688px" is "609.688px"",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "646.312px" is "638.312px"",
        "div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "8.08px 8px"",
        "div > slider-control > slider-track > slider-thumb[2]: --position "50.493750000000006%" is undefined",
        "div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[2] > input: box 639.31,-5 14×14 is 638.31,-6 14×14",
      ]
    `)
  })

  const dark = async (
    width: number,
    value: number | ReadonlyArray<number>,
    disabled = false
  ): Promise<ParityResult> => {
    document.documentElement.classList.add("dark")
    await page.viewport(width, 800)
    return parity({
      reference: (
        <div className="w-80 p-4">
          <CossSlider defaultValue={value} disabled={disabled} getAriaLabel={rangeLabel} />
        </div>
      ),
      effect: (h) =>
        h.div.class("w-80 p-4").children(Slider(h, { props: { value, disabled }, getAriaLabel: rangeLabel }))
    })
  }

  it("dark, 1280px wide, one thumb", async () => {
    const result = await dark(1280, 30)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div > slider-control > slider-track: inline-size, width "288px" is "272px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "144px 2px" is "136px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 16,16 288×4 is 24,16 272×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "188.406px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "31.11111111111111%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "182.406px" is "174.406px"",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "89.5938px" is "81.5938px"",
        "div > div > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "4.8px 8px"",
        "div > div > slider-control > slider-track > slider-thumb: --position "31.11111111111111%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb > input: box 98.59,11 14×14 is 97.59,10 14×14",
      ]
    `)
  })

  it("dark, 1280px wide, a range", async () => {
    const result = await dark(1280, [20, 80])
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div > slider-control > slider-track: inline-size, width "288px" is "272px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "144px 2px" is "136px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 16,16 288×4 is 24,16 272×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-62.3906px" is "52.4219px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "62.3906px" is "54.3906px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --relative-size "56.66666666666666%" is undefined",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "21.666666666666668%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "209.609px" is "201.609px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "62.3906px" is "54.3906px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "3.2px 8px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --position "21.666666666666668%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: box 71.39,11 14×14 is 70.39,10 14×14",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "46.4062px" is "38.4062px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "225.594px" is "217.594px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "12.8px 8px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --position "78.33333333333333%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: box 234.59,11 14×14 is 233.59,10 14×14",
      ]
    `)
  })

  it("dark, 1280px wide, disabled, at the end", async () => {
    const result = await dark(1280, 100, true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div > slider-control > slider-track: inline-size, width "288px" is "272px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "144px 2px" is "136px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 16,16 288×4 is 24,16 272×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "-2px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "97.22222222222221%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "-8px" is "-16px"",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "280px" is "272px"",
        "div > div > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "16px 8px"",
        "div > div > slider-control > slider-track > slider-thumb: --position "97.22222222222221%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb > input: box 289,11 14×14 is 288,10 14×14",
      ]
    `)
  })

  it("dark, 400px wide, one thumb", async () => {
    const result = await dark(400, 30)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "10px"",
        "div > div > slider-control > slider-track: inline-size, width "288px" is "268px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "144px 2px" is "134px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-8px"",
        "div > div > slider-control > slider-track: box 16,16 288×4 is 26,16 268×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "185.609px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-10px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "31.38888888888889%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "177.609px" is "167.609px"",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "90.3906px" is "80.3906px"",
        "div > div > slider-control > slider-track > slider-thumb: transform-origin "10px 10px" is "6px 10px"",
        "div > div > slider-control > slider-track > slider-thumb: --position "31.38888888888889%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb > input: box 97.39,9 18×18 is 96.39,8 18×18",
      ]
    `)
  })

  it("dark, 400px wide, a range", async () => {
    const result = await dark(400, [20, 80])
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "10px"",
        "div > div > slider-control > slider-track: inline-size, width "288px" is "268px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "144px 2px" is "134px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-8px"",
        "div > div > slider-control > slider-track: box 16,16 288×4 is 26,16 268×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-63.5938px" is "51.6094px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "63.5938px" is "53.5938px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --relative-size "55.83333333333334%" is undefined",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "22.083333333333332%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "204.406px" is "194.406px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "63.5938px" is "53.5938px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: transform-origin "10px 10px" is "4px 10px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --position "22.083333333333332%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: box 70.59,9 18×18 is 69.59,8 18×18",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "43.6094px" is "33.6094px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "224.391px" is "214.391px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: transform-origin "10px 10px" is "16px 10px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --position "77.91666666666667%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: box 231.39,9 18×18 is 230.39,8 18×18",
      ]
    `)
  })

  it("dark, 400px wide, disabled, at the end", async () => {
    const result = await dark(400, 100, true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "10px"",
        "div > div > slider-control > slider-track: inline-size, width "288px" is "268px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "144px 2px" is "134px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-8px"",
        "div > div > slider-control > slider-track: box 16,16 288×4 is 26,16 268×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "-2px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-10px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "96.52777777777779%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "-10px" is "-20px"",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "278px" is "268px"",
        "div > div > slider-control > slider-track > slider-thumb: transform-origin "10px 10px" is "20px 10px"",
        "div > div > slider-control > slider-track > slider-thumb: --position "96.52777777777779%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb > input: box 285,9 18×18 is 284,8 18×18",
      ]
    `)
  })

  it("dark, focused", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity({
      reference: <CossSlider defaultValue={50} getAriaLabel={rangeLabel} />,
      effect: (h) => Slider(h, { props: { value: 50 }, getAriaLabel: rangeLabel }),
      interact: () => userEvent.keyboard("{Tab}")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "630px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: inset-inline-end, right "624px" is "616px"",
        "div > slider-control > slider-track > slider-thumb: inset-inline-start, left "640px" is "632px"",
        "div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb > input: box 633,-5 14×14 is 632,-6 14×14",
      ]
    `)
  })

  it("vertical, at the end, 400px wide", async () => {
    await page.viewport(400, 800)
    const result = await parity({
      reference: (
        <div className="p-4">
          <CossSlider defaultValue={100} getAriaLabel={rangeLabel} orientation="vertical" />
        </div>
      ),
      effect: (h) =>
        h.div.class("p-4").children(
          Slider(h, { props: { value: 100, orientation: "vertical" }, getAriaLabel: rangeLabel })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-block-end, padding-block-start, padding-bottom, padding-top "0px" is "10px"",
        "div > div > slider-control > slider-track: block-size, height "176px" is "156px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "2px 88px" is "2px 78px"",
        "div > div > slider-control > slider-track::before: bottom, inset-block-end, inset-block-start, top "2px" is "-8px"",
        "div > div > slider-control > slider-track: box 16,16 4×176 is 16,26 4×156",
        "div > div > slider-control > slider-track > slider-indicator: bottom, inset-block-end "0px" is "-10px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-block-start, top "8px" is "-2px"",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "94.31818181818183%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: bottom, inset-block-end "166px" is "156px"",
        "div > div > slider-control > slider-track > slider-thumb: inset-block-start, top "-10px" is "-20px"",
        "div > div > slider-control > slider-track > slider-thumb: transform-origin "10px 10px" is "10px 0px"",
        "div > div > slider-control > slider-track > slider-thumb: --position "94.31818181818183%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb > input: box 9,17 18×18 is 8,16 18×18",
      ]
    `)
  })

  // One thumb, in the middle: until a held thumb first moves, the reference grows it from its own centre, and from
  // then on inside the control, as the port always does. In the middle the two are the same.
  it("a thumb held by the pointer", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={50} getAriaLabel={() => "Value"} />,
      effect: (h) => Slider(h, { props: { value: 50 }, getAriaLabel: () => "Value" }),
      interact: holdThumb
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 1280×4 is 8,0 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "630px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: inset-inline-end, right "624px" is "616px"",
        "div > slider-control > slider-track > slider-thumb: inset-inline-start, left "640px" is "632px"",
        "div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb > input: box 631.6,-6.4 16.8×16.8 is 630.4,-7.6 16.8×16.8",
      ]
    `)
  })

  // A held thumb is larger, and stays inside the control's ends. 400px wide, where it grows from 20px to 24px and
  // both sides place it on whole pixels: 16px grow to 19.2px, whose edge the two smooth differently.
  const heldAt = async (orientation: "horizontal" | "vertical", share: number): Promise<ParityResult> => {
    await page.viewport(400, 800)
    return parity({
      reference: (
        <div className="p-4">
          <div className="size-44">
            <CossSlider defaultValue={25} getAriaLabel={() => "Volume"} orientation={orientation} />
          </div>
        </div>
      ),
      effect: (h) => h.div.class("p-4").children(VolumeSlider(h, { props: { orientation } })),
      interact: dragThumbTo(share, orientation === "vertical")
    })
  }

  it("a thumb dragged to the end, still held", async () => {
    const result = await heldAt("horizontal", 1)
    // Both sides took the drag.
    expect(result.referenceHtml).toContain("aria-valuenow=\"100\"")
    expect(result.effectHtml).toContain("aria-valuenow=\"100\"")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "10px"",
        "div > div > div > slider-control > slider-track: inline-size, width "176px" is "156px"",
        "div > div > div > slider-control > slider-track: perspective-origin, transform-origin "88px 2px" is "78px 2px"",
        "div > div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-8px"",
        "div > div > div > slider-control > slider-track: box 16,16 176×4 is 26,16 156×4",
        "div > div > div > slider-control > slider-track > slider-indicator: inline-size, width "164px" is "166px"",
        "div > div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "-2px"",
        "div > div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-10px"",
        "div > div > div > slider-control > slider-track > slider-indicator: perspective-origin, transform-origin "82px 2px" is "83px 2px"",
        "div > div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > div > slider-control > slider-track > slider-indicator: --start-position "93.18181818181817%" is undefined",
        "div > div > div > slider-control > slider-track > slider-indicator: box 18,16 164×4 is 18,16 166×4",
        "div > div > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "-8px" is "-20px"",
        "div > div > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "164px" is "156px"",
        "div > div > div > slider-control > slider-track > slider-thumb: transform-origin "10px 10px" is "20px 10px"",
        "div > div > div > slider-control > slider-track > slider-thumb: --position "93.18181818181817%" is undefined",
        "div > div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: box 169.2,7.2 21.6×21.6 is 168,6 21.6×21.6",
      ]
    `)
  })

  it("a thumb dragged to the start, still held", async () => {
    const result = await heldAt("horizontal", 0)
    // Both sides took the drag.
    expect(result.referenceHtml).toContain("aria-valuenow=\"0\"")
    expect(result.effectHtml).toContain("aria-valuenow=\"0\"")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "10px"",
        "div > div > div > slider-control > slider-track: inline-size, width "176px" is "156px"",
        "div > div > div > slider-control > slider-track: perspective-origin, transform-origin "88px 2px" is "78px 2px"",
        "div > div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-8px"",
        "div > div > div > slider-control > slider-track: box 16,16 176×4 is 26,16 156×4",
        "div > div > div > slider-control > slider-track > slider-indicator: inline-size, width "12px" is "10px"",
        "div > div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "154px"",
        "div > div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-10px"",
        "div > div > div > slider-control > slider-track > slider-indicator: perspective-origin, transform-origin "6px 2px" is "5px 2px"",
        "div > div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > div > slider-control > slider-track > slider-indicator: --start-position "6.8181818181818175%" is undefined",
        "div > div > div > slider-control > slider-track > slider-indicator: box 18,16 12×4 is 18,16 10×4",
        "div > div > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "144px" is "136px"",
        "div > div > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "12px" is "0px"",
        "div > div > div > slider-control > slider-track > slider-thumb: transform-origin "10px 10px" is "0px 10px"",
        "div > div > div > slider-control > slider-track > slider-thumb: --position "6.8181818181818175%" is undefined",
        "div > div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: box 17.2,7.2 21.6×21.6 is 16,6 21.6×21.6",
      ]
    `)
  })

  it("a thumb dragged to the end, still held, vertical", async () => {
    const result = await heldAt("vertical", 1)
    // Both sides took the drag.
    expect(result.referenceHtml).toContain("aria-valuenow=\"100\"")
    expect(result.effectHtml).toContain("aria-valuenow=\"100\"")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > div > slider-control: padding-block-end, padding-block-start, padding-bottom, padding-top "0px" is "10px"",
        "div > div > div > slider-control > slider-track: block-size, height "176px" is "156px"",
        "div > div > div > slider-control > slider-track: perspective-origin, transform-origin "2px 88px" is "2px 78px"",
        "div > div > div > slider-control > slider-track::before: bottom, inset-block-end, inset-block-start, top "2px" is "-8px"",
        "div > div > div > slider-control > slider-track: box 16,16 4×176 is 16,26 4×156",
        "div > div > div > slider-control > slider-track > slider-indicator: block-size, height "164px" is "166px"",
        "div > div > div > slider-control > slider-track > slider-indicator: bottom, inset-block-end "0px" is "-10px"",
        "div > div > div > slider-control > slider-track > slider-indicator: inset-block-start, top "10px" is "-2px"",
        "div > div > div > slider-control > slider-track > slider-indicator: perspective-origin, transform-origin "2px 82px" is "2px 83px"",
        "div > div > div > slider-control > slider-track > slider-indicator: --start-position "93.18181818181817%" is undefined",
        "div > div > div > slider-control > slider-track > slider-indicator: box 16,26 4×164 is 16,24 4×166",
        "div > div > div > slider-control > slider-track > slider-thumb: bottom, inset-block-end "164px" is "156px"",
        "div > div > div > slider-control > slider-track > slider-thumb: inset-block-start, top "-8px" is "-20px"",
        "div > div > div > slider-control > slider-track > slider-thumb: transform-origin "10px 10px" is "10px 0px"",
        "div > div > div > slider-control > slider-track > slider-thumb: --position "93.18181818181817%" is undefined",
        "div > div > div > slider-control > slider-track > slider-thumb: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > div > slider-control > slider-track > slider-thumb: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > div > slider-control > slider-track > slider-thumb > input: box 7.2,17.2 21.6×21.6 is 6,16 21.6×21.6",
      ]
    `)
  })

  it("text of its own for the value", async () => {
    const result = await parity({
      reference: (
        <CossSlider defaultValue={[200, 780]} getAriaLabel={rangeLabel} max={900}>
          <CossSliderValue>{(_formatted, values) => `$${values[0]} to $${values[1]}`}</CossSliderValue>
        </CossSlider>
      ),
      effect: (h) =>
        Slider(h, {
          props: { value: [200, 780], max: 900 },
          getAriaLabel: rangeLabel,
          children: (slider) => [SliderValue(h, slider).children(`$${slider.values[0]} to $${slider.values[1]}`)]
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,20 1280×4 is 8,20 1264×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-288.875px" is "166.562px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "288.875px" is "280.875px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --relative-size "63.638888888888886%" is undefined",
        "div > slider-control > slider-track > slider-indicator: --start-position "22.569444444444443%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "975.125px" is "967.125px"",
        "div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "288.875px" is "280.875px"",
        "div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "3.55552px 8px"",
        "div > slider-control > slider-track > slider-thumb[1]: --position "22.569444444444443%" is undefined",
        "div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[1] > input: box 281.88,15 14×14 is 280.88,14 14×14",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "160.547px" is "152.531px"",
        "div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "1103.45px" is "1095.47px"",
        "div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "13.8667px 8px"",
        "div > slider-control > slider-track > slider-thumb[2]: --position "86.20833333333333%" is undefined",
        "div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb[2] > input: box 1096.45,15 14×14 is 1095.47,14 14×14",
      ]
    `)
  })

  it("attributes and a class on the root", async () => {
    const result = await parity({
      reference: (
        <CossSlider
          aria-describedby="hint"
          aria-label="Opacity"
          className="max-w-60"
          data-testid="opacity"
          defaultValue={50}
          id="opacity"
        />
      ),
      effect: (h) =>
        Slider(h, {
          class: "max-w-60",
          element: h.div.attrs({
            "aria-describedby": "hint",
            "aria-label": "Opacity",
            "data-testid": "opacity",
            id: "opacity"
          }),
          props: { value: 50 }
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: inline-size, width "240px" is "224px"",
        "div > slider-control > slider-track: perspective-origin, transform-origin "120px 2px" is "112px 2px"",
        "div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > slider-control > slider-track: box 0,0 240×4 is 8,0 224×4",
        "div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "110px"",
        "div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: inset-inline-end, right "104px" is "96px"",
        "div > slider-control > slider-track > slider-thumb: inset-inline-start, left "120px" is "112px"",
        "div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
        "div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > slider-control > slider-track > slider-thumb > input: box 113,-5 14×14 is 112,-6 14×14",
      ]
    `)
  })

  it("beside a number field", async () => {
    const result = await parity({
      reference: (
        <div className="flex items-center gap-4">
          <CossSlider className="flex-1" getAriaLabel={() => "Slider value"} max={150} min={0} value={25} />
          <CossNumberInput class="w-12" label="Enter slider value" max={150} min={0} value={25} />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex items-center gap-4").children(
          Slider(h, { class: "flex-1", props: { value: 25, min: 0, max: 150 }, getAriaLabel: () => "Slider value" }),
          NumberInput(h, { class: "w-12", label: "Enter slider value", max: 150, min: 0, value: 25 })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div > slider-control > slider-track: inline-size, width "1216px" is "1200px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "608px 2px" is "600px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 0,12 1216×4 is 8,12 1200×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "998px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "17.105263157894736%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "992px" is "984px"",
        "div > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "208px" is "200px"",
        "div > div > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "2.66672px 8px"",
        "div > div > slider-control > slider-track > slider-thumb: --position "17.105263157894736%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb > input: box 201,7 14×14 is 200,6 14×14",
      ]
    `)
  })

  it("a range between two number fields", async () => {
    const result = await parity({
      reference: (
        <div className="flex items-center gap-2">
          <CossNumberInput class="w-10" label="Minimum value" max={20} min={0} value={0} />
          <CossSlider className="flex-1" getAriaLabel={rangeLabel} max={50} min={0} value={[0, 20]} />
          <CossNumberInput class="w-10" label="Maximum value" max={50} min={0} value={20} />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex items-center gap-2").children(
          NumberInput(h, { class: "w-10", label: "Minimum value", max: 20, min: 0, value: 0 }),
          Slider(h, { class: "flex-1", props: { value: [0, 20], min: 0, max: 50 }, getAriaLabel: rangeLabel }),
          NumberInput(h, { class: "w-10", label: "Maximum value", max: 50, min: 0, value: 20 })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div > slider-control > slider-track: inline-size, width "1184px" is "1168px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "592px 2px" is "584px 2px"",
        "div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 48,12 1184×4 is 56,12 1168×4",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-8px" is "698.812px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "8px" is "0px"",
        "div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div > slider-control > slider-track > slider-indicator: --relative-size "39.45945945945946%" is undefined",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "0.6756756756756757%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "1160px" is "1152px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "8px" is "0px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "0px 8px"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --position "0.6756756756756757%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: box 49,7 14×14 is 48,6 14×14",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "692.812px" is "684.812px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "475.188px" is "467.188px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "6.4px 8px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --position "40.13513513513514%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[2] > input: box 516.19,7 14×14 is 515.19,6 14×14",
      ]
    `)
  })

  it("vertical, over a number field", async () => {
    const result = await parity({
      reference: (
        <div className="flex flex-col items-center justify-center gap-4">
          <CossSlider getAriaLabel={() => "Slider value"} max={100} min={0} orientation="vertical" value={25} />
          <CossNumberInput class="w-16" label="Enter slider value" max={100} min={0} value={25} />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col items-center justify-center gap-4").children(
          Slider(h, {
            props: { value: 25, min: 0, max: 100, orientation: "vertical" },
            getAriaLabel: () => "Slider value"
          }),
          NumberInput(h, { class: "w-16", label: "Enter slider value", max: 100, min: 0, value: 25 })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div > slider-control: padding-block-end, padding-block-start, padding-bottom, padding-top "0px" is "8px"",
        "div > div > slider-control > slider-track: block-size, height "176px" is "160px"",
        "div > div > slider-control > slider-track: perspective-origin, transform-origin "2px 88px" is "2px 80px"",
        "div > div > slider-control > slider-track::before: bottom, inset-block-end, inset-block-start, top "2px" is "-6px"",
        "div > div > slider-control > slider-track: box 638,0 4×176 is 638,8 4×160",
        "div > div > slider-control > slider-track > slider-indicator: bottom, inset-block-end "0px" is "-8px"",
        "div > div > slider-control > slider-track > slider-indicator: inset-block-start, top "126px" is "118px"",
        "div > div > slider-control > slider-track > slider-indicator: --start-position "27.27272727272727%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: bottom, inset-block-end "48px" is "40px"",
        "div > div > slider-control > slider-track > slider-thumb: inset-block-start, top "112px" is "104px"",
        "div > div > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "8px 12px"",
        "div > div > slider-control > slider-track > slider-thumb: --position "27.27272727272727%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb > input: box 633,121 14×14 is 632,120 14×14",
      ]
    `)
  })

  it("labelled rows with number fields, in a fieldset", async () => {
    const result = await parity({
      reference: (
        <CossFieldset className="flex w-full flex-col gap-4">
          <CossFieldsetLegend>Object position</CossFieldsetLegend>
          <div className="flex flex-col gap-2">
            {axes.map(({ axis, value }) => (
              <div className="flex items-center gap-2" key={axis}>
                <CossLabel className="w-3 text-muted-foreground text-xs">{axis}</CossLabel>
                <CossSlider
                  className="flex-1"
                  getAriaLabel={() => `${axis} position`}
                  max={10}
                  min={-10}
                  value={value}
                />
                <CossNumberInput class="w-16" label={`Enter ${axis} value`} max={10} min={-10} value={value} />
              </div>
            ))}
          </div>
        </CossFieldset>
      ),
      effect: (h) =>
        Fieldset(h, {
          props: {},
          view: (fieldset) =>
            FieldsetRoot(h, fieldset, { class: "flex w-full flex-col gap-4" }).children(
              FieldsetLegend(h, fieldset).children("Object position"),
              h.div.class("flex flex-col gap-2").children(
                axes.map(({ axis, value }) =>
                  h.div.class("flex items-center gap-2").children(
                    Label(h, { class: "w-3 text-muted-foreground text-xs" }).children(axis),
                    Slider(h, {
                      key: axis,
                      class: "flex-1",
                      props: { value, min: -10, max: 10 },
                      getAriaLabel: () => `${axis} position`
                    }),
                    NumberInput(h, { class: "w-16", label: `Enter ${axis} value`, max: 10, min: -10, value })
                  )
                )
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "fieldset > div > div[1] > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "fieldset > div > div[1] > div > slider-control > slider-track: inline-size, width "1188px" is "1172px"",
        "fieldset > div > div[1] > div > slider-control > slider-track: perspective-origin, transform-origin "594px 2px" is "586px 2px"",
        "fieldset > div > div[1] > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "fieldset > div > div[1] > div > slider-control > slider-track: box 20,52 1188×4 is 28,52 1172×4",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "701.203px"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-indicator: --start-position "40.13468013468013%" is undefined",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "695.203px" is "687.203px"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "476.797px" is "468.797px"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "6.4px 8px"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb: --position "40.13468013468013%" is undefined",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb > input: box 489.8,47 14×14 is 488.8,46 14×14",
        "fieldset > div > div[2] > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "fieldset > div > div[2] > div > slider-control > slider-track: inline-size, width "1188px" is "1172px"",
        "fieldset > div > div[2] > div > slider-control > slider-track: perspective-origin, transform-origin "594px 2px" is "586px 2px"",
        "fieldset > div > div[2] > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "fieldset > div > div[2] > div > slider-control > slider-track: box 20,88 1188×4 is 28,88 1172×4",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "349.609px"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-indicator: --start-position "69.73063973063974%" is undefined",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "343.609px" is "335.609px"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "828.391px" is "820.391px"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb: transform-origin "8px 8px" is "11.2px 8px"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb: --position "69.73063973063974%" is undefined",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb > input: box 841.39,83 14×14 is 840.39,82 14×14",
      ]
    `)
  })

  it("between two buttons, in a field", async () => {
    const result = await parity({
      reference: (
        <CossField name="credits">
          <CossFieldLabel className="tabular-nums">100 credits/mo</CossFieldLabel>
          <div className="flex items-center gap-2">
            <CossButton aria-label="Decrease value" size="icon" variant="outline">
              <LucideMinusIcon aria-hidden="true" />
            </CossButton>
            <CossSlider aria-label="Credits slider" className="flex-1" max={200} min={0} step={5} value={100} />
            <CossButton aria-label="Increase value" size="icon" variant="outline">
              <LucidePlusIcon aria-hidden="true" />
            </CossButton>
          </div>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field, { class: "tabular-nums" }).children("100 credits/mo"),
              h.div.class("flex items-center gap-2").children(
                Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Decrease value").children(
                  MinusIcon(h)
                ),
                Slider(h, {
                  class: "flex-1",
                  element: h.div.attr("aria-label", "Credits slider"),
                  input: () => field.control(h.input),
                  props: { value: 100, min: 0, max: 200, step: 5 }
                }),
                Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Increase value").children(
                  PlusIcon(h)
                )
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > div > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "field > div > div > slider-control > slider-track: inline-size, width "176px" is "160px"",
        "field > div > div > slider-control > slider-track: perspective-origin, transform-origin "88px 2px" is "80px 2px"",
        "field > div > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "field > div > div > slider-control > slider-track: box 40,38 176×4 is 48,38 160×4",
        "field > div > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "0px" is "78px"",
        "field > div > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "0px" is "-8px"",
        "field > div > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "field > div > div > slider-control > slider-track > slider-indicator: --start-position "50%" is undefined",
        "field > div > div > slider-control > slider-track > slider-thumb: inset-inline-end, right "72px" is "64px"",
        "field > div > div > slider-control > slider-track > slider-thumb: inset-inline-start, left "88px" is "80px"",
        "field > div > div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
        "field > div > div > slider-control > slider-track > slider-thumb: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "field > div > div > slider-control > slider-track > slider-thumb > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "field > div > div > slider-control > slider-track > slider-thumb > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "field > div > div > slider-control > slider-track > slider-thumb > input: clip-path "inset(50%)" is "none"",
        "field > div > div > slider-control > slider-track > slider-thumb > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "field > div > div > slider-control > slider-track > slider-thumb > input: position "fixed" is "absolute"",
        "field > div > div > slider-control > slider-track > slider-thumb > input: box 121,33 14×14 is 120,32 14×14",
      ]
    `)
  })

  it("a range in a fieldset, its values in the legend", async () => {
    const result = await parity({
      reference: (
        <CossFieldset className="flex w-full flex-col gap-3">
          <CossFieldsetLegend className="tabular-nums">From $5 to $1,240+</CossFieldsetLegend>
          <CossSlider
            className="flex-1"
            getAriaLabel={(index) => (index === 0 ? "Minimum price" : "Maximum price")}
            max={1240}
            min={5}
            value={[5, 1240]}
          />
        </CossFieldset>
      ),
      effect: (h) =>
        Fieldset(h, {
          props: {},
          view: (fieldset) =>
            FieldsetRoot(h, fieldset, { class: "flex w-full flex-col gap-3" }).children(
              FieldsetLegend(h, fieldset, { class: "tabular-nums" }).children("From $5 to $1,240+"),
              Slider(h, {
                class: "flex-1",
                getAriaLabel: (index) => (index === 0 ? "Minimum price" : "Maximum price"),
                props: { value: [5, 1240], min: 5, max: 1240 }
              })
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "fieldset > div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "fieldset > div > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "fieldset > div > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "fieldset > div > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "fieldset > div > slider-control > slider-track: box 0,36 1280×4 is 8,36 1264×4",
        "fieldset > div > slider-control > slider-track > slider-indicator: inset-inline-end, right "-8px" is "-2px"",
        "fieldset > div > slider-control > slider-track > slider-indicator: inset-inline-start, left "8px" is "0px"",
        "fieldset > div > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "fieldset > div > slider-control > slider-track > slider-indicator: --relative-size "98.75%" is undefined",
        "fieldset > div > slider-control > slider-track > slider-indicator: --start-position "0.625%" is undefined",
        "fieldset > div > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "1256px" is "1248px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "8px" is "0px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "0px 8px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1]: --position "0.625%" is undefined",
        "fieldset > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1] > input: box 1,31 14×14 is 0,30 14×14",
        "fieldset > div > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "-8px" is "-16px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "1272px" is "1264px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "16px 8px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2]: --position "99.375%" is undefined",
        "fieldset > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2] > input: box 1265,31 14×14 is 1264,30 14×14",
      ]
    `)
  })

  it("a range under a histogram, over two inputs", async () => {
    const result = await parity({
      reference: (
        <div className="flex flex-col gap-4">
          <div>
            <div aria-hidden="true" className="flex h-12 w-full items-end px-3">
              {bars.map((bar, index) => (
                <div className="flex flex-1 justify-center" key={index} style={{ height: `${bar.share * 100}%` }}>
                  <span
                    className="mx-px size-full bg-primary/20 data-[selected=true]:bg-primary/50"
                    data-selected={bar.selected}
                  />
                </div>
              ))}
            </div>
            <CossSlider className="*:min-w-0!" getAriaLabel={rangeLabel} max={900} min={80} value={[200, 780]} />
          </div>
          <div className="flex items-center justify-between gap-4">
            {[200, 780].map((value, index) => (
              <CossInputGroup key={value}>
                <CossNumberField max={900} min={80} value={value}>
                  <CossNumberFieldInput aria-label={rangeLabel(index)} className="text-left" />
                </CossNumberField>
                <CossInputGroupAddon>
                  <CossInputGroupText>$</CossInputGroupText>
                </CossInputGroupAddon>
              </CossInputGroup>
            ))}
          </div>
          <CossButton className="w-full" variant="outline">Show 95 items</CossButton>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col gap-4").children(
          h.div.children(
            h.div.class("flex h-12 w-full items-end px-3").attr("aria-hidden", "true").children(
              bars.map((bar) =>
                h.div.class("flex flex-1 justify-center").style({ height: `${bar.share * 100}%` }).children(
                  h.span
                    .class("mx-px size-full bg-primary/20 data-[selected=true]:bg-primary/50")
                    .attr("data-selected", String(bar.selected))
                )
              )
            ),
            Slider(h, {
              class: "*:min-w-0!",
              getAriaLabel: rangeLabel,
              props: { value: [200, 780], min: 80, max: 900 }
            })
          ),
          h.div.class("flex items-center justify-between gap-4").children(
            [200, 780].map((value, index) =>
              InputGroup(h).children(
                NumberField(h, {
                  key: String(value),
                  props: { value, min: 80, max: 900 },
                  onEmit: ignoreNumber,
                  view: (numberField) =>
                    NumberFieldRoot(h, numberField).children(
                      NumberFieldInput(h, numberField, { class: "text-left" }).attr("aria-label", rangeLabel(index))
                    )
                }),
                InputGroupAddon(h).children(InputGroupText(h).children("$"))
              )
            )
          ),
          Button(h, { class: "w-full", variant: "outline" }).children("Show 95 items")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > div[1] > div[2] > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > div[1] > div[2] > slider-control > slider-track: inline-size, width "1280px" is "1264px"",
        "div > div[1] > div[2] > slider-control > slider-track: perspective-origin, transform-origin "640px 2px" is "632px 2px"",
        "div > div[1] > div[2] > slider-control > slider-track::before: inset-inline-end, inset-inline-start, left, right "2px" is "-6px"",
        "div > div[1] > div[2] > slider-control > slider-track: box 0,48 1280×4 is 8,48 1264×4",
        "div > div[1] > div[2] > slider-control > slider-track > slider-indicator: inset-inline-end, right "-192.969px" is "182.984px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-indicator: inset-inline-start, left "192.969px" is "184.969px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-indicator: position "relative" is "absolute"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-indicator: --relative-size "69.84756097560975%" is undefined",
        "div > div[1] > div[2] > slider-control > slider-track > slider-indicator: --start-position "15.076219512195124%" is undefined",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1]: inset-inline-end, right "1071.03px" is "1063.03px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1]: inset-inline-start, left "192.969px" is "184.969px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1]: transform-origin "8px 8px" is "2.34144px 8px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1]: --position "15.076219512195124%" is undefined",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1] > input: box 185.97,43 14×14 is 184.97,42 14×14",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2]: inset-inline-end, right "176.984px" is "168.984px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2]: inset-inline-start, left "1087.02px" is "1079.02px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2]: transform-origin "8px 8px" is "13.6586px 8px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2]: --position "84.92378048780488%" is undefined",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2]: --tw-translate-x, --tw-translate-y "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2] > input: clip-path "inset(50%)" is "none"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2] > input: position "fixed" is "absolute"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2] > input: box 1080.02,43 14×14 is 1079.02,42 14×14",
      ]
    `)
  })
})
