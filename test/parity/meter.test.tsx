import {
  Meter as CossMeter,
  MeterIndicator as CossMeterIndicator,
  MeterLabel as CossMeterLabel,
  MeterTrack as CossMeterTrack,
  MeterValue as CossMeterValue
} from "@coss/ui/components/meter"
import { Meter } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue } from "#ui/meter"
import { parity } from "../support/parity.tsx"

// Every line of the `rendered` below is about the hidden mark that ends the bar for one screen reader:
// the kit hides it its own way, and it takes no room. The last one also has the fill's width, which the kit
// writes to 3 decimals of a percent.
describe("meter", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > span: bottom, inset-block-end "799px" is "801px"",
        "div > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > span: clip-path "inset(50%)" is "none"",
        "div > span: inset-inline-end, right "1279px" is "1281px"",
        "div > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > span: position "fixed" is "absolute"",
        "div > span: user-select "auto" is "none"",
        "div > span: box 0,0 1×1 is -1,-1 1×1",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > span: bottom, inset-block-end "799px" is "801px"",
        "div > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > span: clip-path "inset(50%)" is "none"",
        "div > span: inset-inline-end, right "1279px" is "1281px"",
        "div > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > span: position "fixed" is "absolute"",
        "div > span: user-select "auto" is "none"",
        "div > span: box 0,0 1×1 is -1,-1 1×1",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > span: bottom, inset-block-end "799px" is "801px"",
        "div > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > span: clip-path "inset(50%)" is "none"",
        "div > span: inset-inline-end, right "1279px" is "1281px"",
        "div > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > span: position "fixed" is "absolute"",
        "div > span: user-select "auto" is "none"",
        "div > span: box 0,0 1×1 is -1,-1 1×1",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > span: bottom, inset-block-end "799px" is "801px"",
        "div > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > span: clip-path "inset(50%)" is "none"",
        "div > span: inset-inline-end, right "1279px" is "1281px"",
        "div > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > span: position "fixed" is "absolute"",
        "div > span: user-select "auto" is "none"",
        "div > span: box 0,0 1×1 is -1,-1 1×1",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > span: bottom, inset-block-end "799px" is "801px"",
        "div > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > span: clip-path "inset(50%)" is "none"",
        "div > span: inset-inline-end, right "1279px" is "1281px"",
        "div > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > span: position "fixed" is "absolute"",
        "div > span: user-select "auto" is "none"",
        "div > span: box 0,0 1×1 is -1,-1 1×1",
      ]
    `)
  })

  it("dark, with a label, a value and a third of the range", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity({
      reference: (
        <CossMeter className="p-4" max={3} value={1}>
          <div className="flex items-center justify-between gap-2">
            <CossMeterLabel>Export data</CossMeterLabel>
            <CossMeterValue />
          </div>
          <CossMeterTrack>
            <CossMeterIndicator />
          </CossMeterTrack>
        </CossMeter>
      ),
      effect: (h) =>
        Meter(h, {
          props: { value: 1, max: 3 },
          view: (meter) =>
            MeterRoot(h, meter, { class: "p-4" }).children(
              h.div.class("flex items-center justify-between gap-2").children(
                MeterLabel(h, meter).children("Export data"),
                MeterValue(h, meter)
              ),
              MeterTrack(h, meter).children(MeterIndicator(h, meter))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > meter-track > meter-indicator: inline-size, width "416px" is "415.984px"",
        "div > meter-track > meter-indicator: perspective-origin "208px 4px" is "207.984px 4px"",
        "div > meter-track > meter-indicator: transform-origin "208px 4px" is "207.992px 4px"",
        "div > span: bottom, inset-block-end "799px" is "785px"",
        "div > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "div > span: clip-path "inset(50%)" is "none"",
        "div > span: inset-block-start, inset-inline-start, left, top "0px" is "16px"",
        "div > span: inset-inline-end, right "1279px" is "1265px"",
        "div > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "div > span: position "fixed" is "absolute"",
        "div > span: user-select "auto" is "none"",
        "div > span: box 0,0 1×1 is 15,15 1×1",
      ]
    `)
  })
})
