import {
  Meter as CossMeter,
  MeterIndicator as CossMeterIndicator,
  MeterLabel as CossMeterLabel,
  MeterTrack as CossMeterTrack,
  MeterValue as CossMeterValue
} from "@coss/ui/components/meter"
import { Meter } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue } from "#ui/meter"
import { parity } from "../support/parity.tsx"

/**
 * The visually hidden `<span>` the kit appends to the root, so NVDA reads the
 * label, is hidden with the kit's own inline style (`position: absolute`,
 * `clip`, `margin: -1px`, `user-select: none`) where Base UI uses
 * `position: fixed` and `clip-path`. The kit draws that node itself, so the
 * port can't restyle it; every case pins the same lines, and nothing else.
 */
const hiddenLabelRendered = [
  "div > span: bottom, inset-block-end \"799px\" is \"801px\"",
  "div > span: clip \"auto\" is \"rect(0px, 0px, 0px, 0px)\"",
  "div > span: clip-path \"inset(50%)\" is \"none\"",
  "div > span: inset-inline-end, right \"1279px\" is \"1281px\"",
  "div > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top \"0px\" is \"-1px\"",
  "div > span: position \"fixed\" is \"absolute\"",
  "div > span: user-select \"auto\" is \"none\"",
  "div > span: box 0,0 1×1 is -1,-1 1×1"
]

describe("meter", () => {
  it("label, value, track and indicator", async () => {
    const result = await parity({
      reference: (
        <CossMeter value={75}>
          <div className="flex items-center justify-between gap-2">
            <CossMeterLabel>Storage usage</CossMeterLabel>
            <CossMeterValue />
          </div>
          <CossMeterTrack>
            <CossMeterIndicator />
          </CossMeterTrack>
        </CossMeter>
      ),
      effect: (h) =>
        Meter(h, {
          props: { value: 75 },
          view: (meter) =>
            MeterRoot(h, meter).children(
              h.div.class("flex items-center justify-between gap-2").children(
                MeterLabel(h, meter).children("Storage usage"),
                MeterValue(h, meter)
              ),
              MeterTrack(h, meter).children(MeterIndicator(h, meter))
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "div > span: style clip-path "inset(50%)" is (absent)",
        "div > span: style left "0px" is (absent)",
        "div > span: style margin "0px" is "-1px"",
        "div > span: style position "fixed" is "absolute"",
        "div > span: style top "0px" is (absent)",
        "div > span: style user-select (absent) is "none"",
      ]
    `)
  })

  it("default children, with an aria-label", async () => {
    const result = await parity({
      reference: <CossMeter aria-label="Storage usage" value={50} />,
      effect: (h) =>
        Meter(h, {
          props: { value: 50 },
          view: (meter) => MeterRoot(h, meter).attr("aria-label", "Storage usage")
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div: aria-labelledby (absent) is "(missing)"",
        "div > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "div > span: style clip-path "inset(50%)" is (absent)",
        "div > span: style left "0px" is (absent)",
        "div > span: style margin "0px" is "-1px"",
        "div > span: style position "fixed" is "absolute"",
        "div > span: style top "0px" is (absent)",
        "div > span: style user-select (absent) is "none"",
      ]
    `)
  })

  it("a custom max and value text", async () => {
    const result = await parity({
      reference: (
        <CossMeter max={5} value={3}>
          <div className="flex items-center justify-between gap-2">
            <CossMeterLabel>Rating</CossMeterLabel>
            <CossMeterValue>{(_formatted, value) => `${value} / 5`}</CossMeterValue>
          </div>
          <CossMeterTrack>
            <CossMeterIndicator />
          </CossMeterTrack>
        </CossMeter>
      ),
      effect: (h) =>
        Meter(h, {
          props: { value: 3, max: 5 },
          view: (meter) =>
            MeterRoot(h, meter).children(
              h.div.class("flex items-center justify-between gap-2").children(
                MeterLabel(h, meter).children("Rating"),
                MeterValue(h, meter).children("3 / 5")
              ),
              MeterTrack(h, meter).children(MeterIndicator(h, meter))
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "div > span: style clip-path "inset(50%)" is (absent)",
        "div > span: style left "0px" is (absent)",
        "div > span: style margin "0px" is "-1px"",
        "div > span: style position "fixed" is "absolute"",
        "div > span: style top "0px" is (absent)",
        "div > span: style user-select (absent) is "none"",
      ]
    `)
  })

  it("a custom min and max", async () => {
    const result = await parity({
      reference: (
        <CossMeter max={1000} min={500} value={700}>
          <div className="flex items-center justify-between gap-2">
            <CossMeterLabel>Bandwidth (Mbps)</CossMeterLabel>
            <CossMeterValue>{(_formatted, value) => value}</CossMeterValue>
          </div>
          <CossMeterTrack>
            <CossMeterIndicator />
          </CossMeterTrack>
        </CossMeter>
      ),
      effect: (h) =>
        Meter(h, {
          props: { value: 700, min: 500, max: 1000 },
          view: (meter) =>
            MeterRoot(h, meter).children(
              h.div.class("flex items-center justify-between gap-2").children(
                MeterLabel(h, meter).children("Bandwidth (Mbps)"),
                MeterValue(h, meter).children("700")
              ),
              MeterTrack(h, meter).children(MeterIndicator(h, meter))
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "div > span: style clip-path "inset(50%)" is (absent)",
        "div > span: style left "0px" is (absent)",
        "div > span: style margin "0px" is "-1px"",
        "div > span: style position "fixed" is "absolute"",
        "div > span: style top "0px" is (absent)",
        "div > span: style user-select (absent) is "none"",
      ]
    `)
  })

  it("every part with a class", async () => {
    const result = await parity({
      reference: (
        <CossMeter className="max-w-64" value={1 / 3 * 100}>
          <CossMeterLabel className="text-xs">Battery</CossMeterLabel>
          <CossMeterValue className="text-muted-foreground" />
          <CossMeterTrack className="rounded-full">
            <CossMeterIndicator className="bg-amber-500" />
          </CossMeterTrack>
        </CossMeter>
      ),
      effect: (h) =>
        Meter(h, {
          props: { value: 1 / 3 * 100 },
          view: (meter) =>
            MeterRoot(h, meter, { class: "max-w-64" }).children(
              MeterLabel(h, meter, { class: "text-xs" }).children("Battery"),
              MeterValue(h, meter, { class: "text-muted-foreground" }),
              MeterTrack(h, meter, { class: "rounded-full" }).children(
                MeterIndicator(h, meter, { class: "bg-amber-500" })
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "div > span: style clip-path "inset(50%)" is (absent)",
        "div > span: style left "0px" is (absent)",
        "div > span: style margin "0px" is "-1px"",
        "div > span: style position "fixed" is "absolute"",
        "div > span: style top "0px" is (absent)",
        "div > span: style user-select (absent) is "none"",
      ]
    `)
  })
})
