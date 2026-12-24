import { DirectionProvider as BaseDirectionProvider } from "@base-ui/react/direction-provider"
import { Button as CossButton } from "@coss/ui/components/button"
import { Slider as CossSlider, SliderValue as CossSliderValue } from "@coss/ui/components/slider"
import { Field as CossField, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Fieldset as CossFieldset, FieldsetLegend as CossFieldsetLegend } from "@coss/ui/components/fieldset"
import { InputGroup as CossInputGroup, InputGroupAddon as CossInputGroupAddon, InputGroupText as CossInputGroupText } from "@coss/ui/components/input-group"
import { Label as CossLabel } from "@coss/ui/components/label"
import {
  NumberField as CossNumberField,
  NumberFieldGroup as CossNumberFieldGroup,
  NumberFieldInput as CossNumberFieldInput
} from "@coss/ui/components/number-field"
import type { Html } from "effect/ui/html"
import { Field, Fieldset, NumberField } from "effect/ui/kit"
import { MinusIcon as LucideMinusIcon, PlusIcon as LucidePlusIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { MinusIcon, PlusIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { InputGroup, InputGroupAddon, InputGroupText } from "#ui/input-group"
import { Label } from "#ui/label"
import { NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { Slider, SliderValue } from "#ui/slider"
import { parity, type ParityResult } from "../support/parity.tsx"

/**
 * What places the track, the fill and the thumbs, which the kit leaves to classes: the reference has inline
 * styles over the whole control, the port a control padded by half a thumb. The tests that pin `rendered` list
 * it all. The rail is the track's `::before`: the track's own box draws nothing. A focused thumb is raised by
 * one where the reference raises it by two.
 */
const placing: Readonly<Record<string, ReadonlySet<string>>> = {
  "slider-control": new Set(["padding-block-end", "padding-block-start", "padding-bottom", "padding-top", "padding-inline-end", "padding-inline-start", "padding-left", "padding-right"]),
  "slider-track": new Set(["inline-size", "width", "block-size", "height", "perspective-origin", "transform-origin", "box"]),
  "slider-track::before": new Set(["inset-inline-end", "inset-inline-start", "left", "right", "inset-block-end", "inset-block-start", "bottom", "top"]),
  "slider-indicator": new Set(["inset-inline-end", "inset-inline-start", "left", "right", "inset-block-end", "inset-block-start", "bottom", "top", "position", "--start-position", "--relative-size"]),
  "slider-thumb": new Set(["inset-inline-end", "inset-inline-start", "left", "right", "inset-block-end", "inset-block-start", "bottom", "top", "--position", "translate", "--tw-translate-x", "--tw-translate-y", "z-index"])
}

/** Whether a line of `rendered` is about how a part is placed, or about the range input, which is visually hidden. */
const placesPart = (line: string): boolean => {
  if (/> slider-thumb(\[\d+\])? > input: /.test(line)) return true
  const [, part, properties] = /(?:^|> )(slider-[a-z]+)(?:\[\d+\])?((?:::before)?: .*)$/.exec(line) ?? []
  if (part === undefined || properties === undefined) return false
  const pseudo = properties.startsWith("::before") ? "::before" : ""
  const names = properties.slice(pseudo.length + 2).replace(/^box .*/, "box").replace(/ (".*|undefined is .*)$/, "").split(", ")
  return names.every((name) => placing[part + pseudo]?.has(name) === true)
}

/** The same picture, and every other computed style, and the boxes of the control, the fill and the thumbs, the same. */
const expectSame = (result: ParityResult) => {
  expect(result.pixels).toEqual([])
  expect(result.rendered.filter((line) => !placesPart(line))).toEqual([])
}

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
    expectSame(result)
    // Everything that places the parts, and the hidden input.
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
        "div > slider-control > slider-track > slider-thumb: --tw-translate-y, --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > slider-control > slider-track > slider-thumb: --position "50%" is undefined",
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
    expectSame(result)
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
    expectSame(result)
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
    expectSame(result)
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
    expectSame(result)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={50} disabled />,
      effect: (h) => Slider(h, { props: { value: 50, disabled: true } })
    })
    expectSame(result)
  })

  it("min, max and step", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={15} getAriaLabel={() => "Storage size in GB"} max={35} min={5} step={5} />,
      effect: (h) =>
        Slider(h, { props: { value: 15, min: 5, max: 35, step: 5 }, getAriaLabel: () => "Storage size in GB" })
    })
    expectSame(result)
  })

  it("range", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={[25, 75]} getAriaLabel={rangeLabel} />,
      effect: (h) => Slider(h, { props: { value: [25, 75] }, getAriaLabel: rangeLabel })
    })
    expectSame(result)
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
    // The kit writes a percentage to 3 decimals: a hundredth of a pixel here.
    expect(result.rendered.filter((line) => !placesPart(line))).toMatchInlineSnapshot(`
      [
        "div > slider-control > slider-track > slider-indicator: inline-size, width "1064.41px" is "1064.42px"",
        "div > slider-control > slider-track > slider-indicator: transform-origin "532.203px 2px" is "532.211px 2px"",
      ]
    `)
  })

  it("three thumbs", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={[20, 50, 80]} getAriaLabel={(index) => `Value ${index + 1}`} />,
      effect: (h) => Slider(h, { props: { value: [20, 50, 80] }, getAriaLabel: (index) => `Value ${index + 1}` })
    })
    expectSame(result)
  })

  it("vertical", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={50} getAriaLabel={() => "Value"} orientation="vertical" />,
      effect: (h) => Slider(h, { props: { value: 50, orientation: "vertical" }, getAriaLabel: () => "Value" })
    })
    expectSame(result)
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
    expectSame(result)
    // Everything that places the parts, and the hidden inputs.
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
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[1]: --position "27.27272727272727%" is undefined",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: bottom, inset-block-end, inset-inline-end, right "0px" is "2px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: clip-path "inset(50%)" is "none"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: position "fixed" is "absolute"",
        "div > div > slider-control > slider-track > slider-thumb[1] > input: box 633,113 14×14 is 632,112 14×14",
        "div > div > slider-control > slider-track > slider-thumb[2]: bottom, inset-block-end "128px" is "120px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: inset-block-start, top "32px" is "24px"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-y "0" is "calc(1 / 2 * 100%)"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --tw-translate-x "0" is "calc(calc(1 / 2 * 100%) * -1)"",
        "div > div > slider-control > slider-track > slider-thumb[2]: --position "72.72727272727273%" is undefined",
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
    expectSame(result)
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
    expectSame(result)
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
    expectSame(result)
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
      effect: (h) =>
        h.div.attr("dir", "rtl").children(Slider(h, { props: { value: 30 }, getAriaLabel: rangeLabel }))
    })
    expectSame(result)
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
    expectSame(result)
  })

  it("a thumb focused from the keyboard", async () => {
    const result = await parity({
      reference: (
        <CossSlider defaultValue={[25, 75]} getAriaLabel={rangeLabel} />
      ),
      effect: (h) =>
        Slider(h, { props: { value: [25, 75] }, getAriaLabel: rangeLabel }),
      interact: () => userEvent.keyboard("{Tab}")
    })
    expectSame(result)
  })

  it("thumbs that overlap, the first one focused", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={[50, 50.5]} getAriaLabel={rangeLabel} step={0.5} />,
      effect: (h) => Slider(h, { props: { value: [50, 50.5], step: 0.5 }, getAriaLabel: rangeLabel }),
      interact: () => userEvent.keyboard("{Tab}")
    })
    expectSame(result)
  })

  for (const width of [1280, 400]) {
    it(`dark, ${width}px wide: one, a range, disabled`, async () => {
      document.documentElement.classList.add("dark")
      await page.viewport(width, 800)
      const sliders: ReadonlyArray<{ readonly value: number | ReadonlyArray<number>; readonly disabled?: boolean }> = [
        { value: 30 },
        { value: [20, 80] },
        { value: 100, disabled: true }
      ]
      for (const { disabled = false, value } of sliders) {
        expectSame(
          await parity({
            reference: (
              <div className="w-80 p-4">
                <CossSlider defaultValue={value} disabled={disabled} getAriaLabel={rangeLabel} />
              </div>
            ),
            effect: (h) => h.div.class("w-80 p-4").children(Slider(h, { props: { value, disabled }, getAriaLabel: rangeLabel }))
          })
        )
      }
    })
  }

  it("vertical, at the end, 400px wide", async () => {
    await page.viewport(400, 800)
    const result = await parity({
      reference: (
        <div className="p-4">
          <CossSlider defaultValue={100} getAriaLabel={rangeLabel} orientation="vertical" />
        </div>
      ),
      effect: (h) =>
        h.div.class("p-4").children(Slider(h, { props: { value: 100, orientation: "vertical" }, getAriaLabel: rangeLabel }))
    })
    expectSame(result)
  })

  it("a thumb held by the pointer", async () => {
    const result = await parity({
      reference: (
        <CossSlider defaultValue={[25, 75]} getAriaLabel={rangeLabel} />
      ),
      effect: (h) =>
        Slider(h, { props: { value: [25, 75] }, getAriaLabel: rangeLabel }),
      interact: holdThumb
    })
    expectSame(result)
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
    expectSame(result)
  })

  it("attributes and a class on the root", async () => {
    const result = await parity({
      reference: (
        <CossSlider aria-describedby="hint" aria-label="Opacity" className="max-w-60" data-testid="opacity" defaultValue={50} id="opacity" />
      ),
      effect: (h) =>
        Slider(h, {
          class: "max-w-60",
          element: h.div.attrs({ "aria-describedby": "hint", "aria-label": "Opacity", "data-testid": "opacity", id: "opacity" }),
          props: { value: 50 }
        })
    })
    expectSame(result)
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
    expectSame(result)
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
    expectSame(result)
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
          Slider(h, { props: { value: 25, min: 0, max: 100, orientation: "vertical" }, getAriaLabel: () => "Slider value" }),
          NumberInput(h, { class: "w-16", label: "Enter slider value", max: 100, min: 0, value: 25 })
        )
    })
    expectSame(result)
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
                <CossSlider className="flex-1" getAriaLabel={() => `${axis} position`} max={10} min={-10} value={value} />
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
    expectSame(result)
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
                Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Decrease value").children(MinusIcon(h)),
                Slider(h, {
                  class: "flex-1",
                  element: h.div.attr("aria-label", "Credits slider"),
                  input: () => field.control(h.input),
                  props: { value: 100, min: 0, max: 200, step: 5 }
                }),
                Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Increase value").children(PlusIcon(h))
              )
            )
        })
    })
    expectSame(result)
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
    expectSame(result)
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
            Slider(h, { class: "*:min-w-0!", getAriaLabel: rangeLabel, props: { value: [200, 780], min: 80, max: 900 } })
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
    expectSame(result)
  })
})
