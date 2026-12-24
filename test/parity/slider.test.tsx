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
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Fieldset, NumberField } from "effect/ui/kit"
import { MinusIcon as LucideMinusIcon, PlusIcon as LucidePlusIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, userEvent } from "vitest/browser"
import { MinusIcon, PlusIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { InputGroup, InputGroupAddon, InputGroupText } from "#ui/input-group"
import { Label } from "#ui/label"
import { NumberFieldGroup, NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { Slider, SliderValue } from "#ui/slider"
import { parity } from "../support/parity.tsx"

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

/** Drags the first thumb to 168px along the control, and keeps the button down. */
const dragThumb = async (body: HTMLElement) => {
  await holdThumb(body)
  const rect = body.querySelector("[data-slot=slider-control]")!.getBoundingClientRect()
  const y = rect.top + rect.height / 2
  for (const offset of [80, 120, 168]) {
    await cdp().send("Input.dispatchMouseEvent", { type: "mouseMoved", x: rect.left + offset, y, button: "left", buttons: 1 })
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
}

const VolumeMessage = UiSchema.TaggedEnum({ MovedVolume: { value: Schema.Number } })

/** The port with a value that moves, as `defaultValue` does in the reference. */
const VolumeSlider = Html.component({
  name: "VolumeSlider",
  model: Schema.Struct({ volume: Schema.Number }),
  message: VolumeMessage
}).make({
  init: () => ({ volume: 25 }),
  update: { MovedVolume: ($, { value }) => $.evolve({ volume: value }) },
  view: (h, model) =>
    Slider(h, {
      class: "w-44!",
      props: { value: model.volume },
      getAriaLabel: () => "Volume",
      onEmit: { Moved: ({ value }) => typeof value === "number" ? VolumeMessage.MovedVolume({ value }) : undefined }
    })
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
      // One component drawn as another: the group, with the root's classes as its `class`.
      NumberFieldGroup(h, numberField, {
        class: `flex flex-col items-start gap-2 ${props.class}`,
        element: numberField.root(h.div.attrs({ "data-size": "sm", "data-slot": "number-field" }))
      })
        .children(NumberFieldInput(h, numberField).attr("aria-label", props.label))
  })

const axes = [{ axis: "X", value: -2 }, { axis: "Y", value: 4 }, { axis: "Z", value: 2 }]
const bars = [
  { share: 0.25, selected: false },
  { share: 1, selected: true },
  { share: 0.5, selected: true },
  { share: 0.75, selected: false }
]

const rangeLabel = (index: number) => (index === 0 ? "Minimum value" : "Maximum value")

describe("slider", () => {
  afterEach(() => mouse("mouseReleased", 2, 700))

  it("one thumb", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={50} getAriaLabel={() => "Value"} />,
      effect: (h) => Slider(h, { props: { value: 50 }, getAriaLabel: () => "Value" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "50%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1]: id "(generated)" is (absent)",
        "div > div[1] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "0%"",
        "div > div[1] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div[1] > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div[1] > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "0%"",
        "div > div[2]: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "100%"",
        "div > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div[2] > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "100%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "50%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > div: aria-labelledby "@field-label" is (absent)",
        "field > div: id "(generated)" is (absent)",
        "field > div > div > field-label: id "(generated)" is (absent)",
        "field > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "field > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "field > div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "field > div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "50%"",
        "field > div > slider-control > slider-track > slider-thumb > input: aria-labelledby "@field-label" is (absent)",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "25%"",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "25%"",
      ]
    `)
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={50} disabled />,
      effect: (h) => Slider(h, { props: { value: 50, disabled: true } })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "50%"",
      ]
    `)
  })

  it("min, max and step", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={15} getAriaLabel={() => "Storage size in GB"} max={35} min={5} step={5} />,
      effect: (h) =>
        Slider(h, { props: { value: 15, min: 5, max: 35, step: 5 }, getAriaLabel: () => "Storage size in GB" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "33.333%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "33.333%"",
      ]
    `)
  })

  it("range", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={[25, 75]} getAriaLabel={rangeLabel} />,
      effect: (h) => Slider(h, { props: { value: [25, 75] }, getAriaLabel: rangeLabel })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "25%"",
        "div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "25%"",
        "div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "75%"",
      ]
    `)
  })

  it("range with a name, a class and the value", async () => {
    const result = await parity({
      reference: (
        <CossSlider
          className="*:min-w-0!"
          getAriaLabel={(index) => (index === 0 ? "Minimum price" : "Maximum price")}
          max={1240}
          min={5}
          name="price-range"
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
          name: "price-range",
          children: (slider) => [SliderValue(h, slider)]
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "84.211%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "15.789%"",
        "div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "15.789%"",
        "div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "100%"",
      ]
    `)
  })

  it("three thumbs", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={[20, 50, 80]} getAriaLabel={(index) => `Value ${index + 1}`} />,
      effect: (h) => Slider(h, { props: { value: [20, 50, 80] }, getAriaLabel: (index) => `Value ${index + 1}` })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "60%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "20%"",
        "div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "20%"",
        "div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "50%"",
        "div > slider-control > slider-track > slider-thumb[3]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[3]: style --slider-thumb-position (absent) is "80%"",
      ]
    `)
  })

  it("vertical", async () => {
    const result = await parity({
      reference: <CossSlider defaultValue={50} getAriaLabel={() => "Value"} orientation="vertical" />,
      effect: (h) => Slider(h, { props: { value: 50, orientation: "vertical" }, getAriaLabel: () => "Value" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "50%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "25%"",
        "div > div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "25%"",
        "div > div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "75%"",
      ]
    `)
  })

  it("vertical, below zero", async () => {
    const bands = [{ label: "60 Hz", value: 2 }, { label: "1k", value: -1 }, { label: "4k", value: -3 }]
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1]: id "(generated)" is (absent)",
        "div > div[1] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "70%"",
        "div > div[1] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div[1] > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div[1] > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "70%"",
        "div > div[2]: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "40%"",
        "div > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div[2] > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "40%"",
        "div > div[3]: id "(generated)" is (absent)",
        "div > div[3] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "20%"",
        "div > div[3] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div[3] > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div[3] > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "20%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "40%"",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "40%"",
        "div > div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "80%"",
        "div > div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "40%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "100%"",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "100%"",
        "div > div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "0%"",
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
      effect: (h) =>
        h.div.attr("dir", "rtl").children(Slider(h, { props: { value: 30 }, getAriaLabel: rangeLabel }))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "30%"",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "70%"",
        "div > div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "70%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "40%"",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "20%"",
        "div > div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "20%"",
        "div > div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "60%"",
      ]
    `)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "25%"",
        "div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "25%"",
        "div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "75%"",
      ]
    `)
  })

  it("thumbs together, the first one used last", async () => {
    const result = await parity({
      reference: (
        <CossSlider defaultValue={[50, 50]} getAriaLabel={rangeLabel} />
      ),
      effect: (h) =>
        Slider(h, { props: { value: [50, 50] }, getAriaLabel: rangeLabel }),
      interact: (body) => {
        const input = body.querySelector<HTMLInputElement>("input[type=range]")!
        input.focus()
        input.blur()
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "0%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "50%"",
        "div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "50%"",
        "div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "50%"",
      ]
    `)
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
    expect(result.design).toEqual([])
    // The kit maps the pointer over the control's content box: while it is down, the port insets that box
    // by half a thumb and the track back out by as much. The boxes are the same.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: margin-inline-end, margin-inline-start, margin-left, margin-right "0px" is "-8px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control: style padding-inline (absent) is "8px"",
        "div > slider-control > slider-track: style margin-inline (absent) is "-8px"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "25%"",
        "div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "25%"",
        "div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "75%"",
      ]
    `)
  })

  it("a thumb dragged to the end, still held", async () => {
    const result = await parity({
      reference: <CossSlider className="w-44!" defaultValue={25} getAriaLabel={() => "Volume"} />,
      effect: (h) => VolumeSlider(h, {}),
      interact: dragThumb
    })
    // Both sides took the drag.
    expect(result.referenceHtml).toContain('aria-valuenow="100"')
    expect(result.effectHtml).toContain('aria-valuenow="100"')
    expect(result.design).toEqual([])
    // The inset content box of a held control, as above.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > slider-control: padding-inline-end, padding-inline-start, padding-left, padding-right "0px" is "8px"",
        "div > slider-control > slider-track: margin-inline-end, margin-inline-start, margin-left, margin-right "0px" is "-8px"",
        "div > slider-control > slider-track > slider-indicator: --start-position "94.54545432871039%" is "94.54545324498956%"",
        "div > slider-control > slider-track > slider-thumb: --position "94.54545432871039%" is "94.54545324498956%"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: id "(generated)" is (absent)",
        "div > slider-control: style padding-inline (absent) is "8px"",
        "div > slider-control > slider-track: style margin-inline (absent) is "-8px"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "100%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > slider-control > slider-track > slider-indicator: style --start-position "94.54545432871039%" is "94.54545324498956%"",
        "div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb: style --position "94.54545432871039%" is "94.54545324498956%"",
        "div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "100%"",
      ]
    `)
  })

  it("a format and a locale", async () => {
    const result = await parity({
      reference: (
        <div className="flex flex-col gap-4">
          <CossSlider
            defaultValue={1234.5}
            step={0.5}
            format={{ style: "currency", currency: "EUR" }}
            getAriaLabel={() => "Price"}
            locale="de-DE"
            max={2000}
          >
            <CossSliderValue />
          </CossSlider>
          <CossSlider defaultValue={[0.2, 0.65]} format={{ style: "percent" }} getAriaLabel={rangeLabel} max={1} step={0.05}>
            <CossSliderValue />
          </CossSlider>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col gap-4").children(
          Slider(h, {
            key: "price",
            props: { value: 1234.5, max: 2000, step: 0.5 },
            format: { style: "currency", currency: "EUR" },
            locale: "de-DE",
            getAriaLabel: () => "Price",
            children: (slider) => [SliderValue(h, slider)]
          }),
          Slider(h, {
            key: "share",
            props: { value: [0.2, 0.65], max: 1, step: 0.05 },
            format: { style: "percent" },
            getAriaLabel: rangeLabel,
            children: (slider) => [SliderValue(h, slider)]
          })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1]: id "(generated)" is (absent)",
        "div > div[1] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "61.725%"",
        "div > div[1] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div[1] > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div[1] > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "61.725%"",
        "div > div[2]: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "45%"",
        "div > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "20%"",
        "div > div[2] > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "20%"",
        "div > div[2] > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "65%"",
      ]
    `)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "50%"",
      ]
    `)
  })

  it("with collision rules: none and swap", async () => {
    const result = await parity({
      reference: (
        <div className="flex flex-col gap-4">
          <CossSlider defaultValue={[25, 75]} getAriaLabel={rangeLabel} thumbCollisionBehavior="none" />
          <CossSlider defaultValue={[25, 75]} getAriaLabel={rangeLabel} thumbCollisionBehavior="swap" />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col gap-4").children(
          Slider(h, { key: "none", props: { value: [25, 75], thumbCollisionBehavior: "none" }, getAriaLabel: rangeLabel }),
          Slider(h, { key: "swap", props: { value: [25, 75], thumbCollisionBehavior: "swap" }, getAriaLabel: rangeLabel })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1]: id "(generated)" is (absent)",
        "div > div[1] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > div[1] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "25%"",
        "div > div[1] > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > div[1] > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "25%"",
        "div > div[1] > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > div[1] > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "75%"",
        "div > div[2]: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "div > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "25%"",
        "div > div[2] > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "25%"",
        "div > div[2] > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > div[2] > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "75%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "16.667%"",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "16.667%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "40%"",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "0%"",
        "div > div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "40%"",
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
          Slider(h, { props: { value: 25, min: 0, max: 100, orientation: "vertical" }, getAriaLabel: () => "Slider value" }),
          NumberInput(h, { class: "w-16", label: "Enter slider value", max: 100, min: 0, value: 25 })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "25%"",
        "div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "div > div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "div > div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "25%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "fieldset > div > div[1] > div: id "(generated)" is (absent)",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "40%"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "fieldset > div > div[1] > div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "40%"",
        "fieldset > div > div[2] > div: id "(generated)" is (absent)",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "70%"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "fieldset > div > div[2] > div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "70%"",
        "fieldset > div > div[3] > div: id "(generated)" is (absent)",
        "fieldset > div > div[3] > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "60%"",
        "fieldset > div > div[3] > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "fieldset > div > div[3] > div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "fieldset > div > div[3] > div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "60%"",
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
                Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Decrease value").children(MinusIcon(h)),
                Slider(h, {
                  class: "flex-1",
                  element: h.div.attr("aria-label", "Credits slider"),
                  input: () => field.control(h.input),
                  name: "credits",
                  props: { value: 100, min: 0, max: 200, step: 5 }
                }),
                Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Increase value").children(PlusIcon(h))
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > div > div: aria-labelledby "@field-label" is (absent)",
        "field > div > div: id "(generated)" is (absent)",
        "field > div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "50%"",
        "field > div > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "field > div > div > slider-control > slider-track > slider-thumb: id "(generated)" is (absent)",
        "field > div > div > slider-control > slider-track > slider-thumb: style --slider-thumb-position (absent) is "50%"",
        "field > div > div > slider-control > slider-track > slider-thumb > input: aria-labelledby "@field-label" is (absent)",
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
            name="price-range"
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
                name: "price-range",
                props: { value: [5, 1240], min: 5, max: 1240 }
              })
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "fieldset > div: id "(generated)" is (absent)",
        "fieldset > div > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "100%"",
        "fieldset > div > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "0%"",
        "fieldset > div > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "fieldset > div > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "0%"",
        "fieldset > div > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "fieldset > div > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "100%"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div[1] > div[2]: id "(generated)" is (absent)",
        "div > div[1] > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-size (absent) is "70.732%"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-indicator: style --slider-indicator-start (absent) is "14.634%"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1]: id "(generated)" is (absent)",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[1]: style --slider-thumb-position (absent) is "14.634%"",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2]: id "(generated)" is (absent)",
        "div > div[1] > div[2] > slider-control > slider-track > slider-thumb[2]: style --slider-thumb-position (absent) is "85.366%"",
      ]
    `)
  })
})
