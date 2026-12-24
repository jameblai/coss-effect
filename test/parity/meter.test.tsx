import {
  Meter as CossMeter,
  MeterIndicator as CossMeterIndicator,
  MeterLabel as CossMeterLabel,
  MeterTrack as CossMeterTrack,
  MeterValue as CossMeterValue
} from "@coss/ui/components/meter"
import { Meter, Tooltip } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue } from "#ui/meter"
import { parity } from "../support/parity.tsx"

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
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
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
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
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
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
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
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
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
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("a name of the caller's own, and a label a component draws", async () => {
    const result = await parity({
      reference: (
        <div>
          <h2 id="heading">Disk</h2>
          <CossMeter aria-labelledby="heading" value={40} />
          <CossMeter value={40}>
            <CossMeterLabel>Memory</CossMeterLabel>
          </CossMeter>
        </div>
      ),
      effect: (h) =>
        h.div.children(
          h.h2.id("heading").children("Disk"),
          Meter(h, {
            key: "disk",
            props: { value: 40 },
            view: (meter) => MeterRoot(h, meter).attr("aria-labelledby", "heading")
          }),
          Meter(h, {
            key: "memory",
            props: { value: 40 },
            view: (meter) =>
              MeterRoot(h, meter).children(Tooltip(h, { props: { open: false }, view: () => MeterLabel(h, meter).children("Memory") }))
          })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })
})
