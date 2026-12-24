import {
  Progress as CossProgress,
  ProgressIndicator as CossProgressIndicator,
  ProgressLabel as CossProgressLabel,
  ProgressTrack as CossProgressTrack,
  ProgressValue as CossProgressValue
} from "@coss/ui/components/progress"
import { Progress, Tooltip } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "#ui/progress"
import { parity } from "../support/parity.tsx"

describe("progress", () => {
  it("default children, with an aria-label", async () => {
    const result = await parity({
      reference: <CossProgress aria-label="Loading progress" value={20} />,
      effect: (h) =>
        Progress(h, {
          props: { value: 20 },
          view: (progress) => ProgressRoot(h, progress).attr("aria-label", "Loading progress")
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("label, value, track and indicator", async () => {
    const result = await parity({
      reference: (
        <CossProgress value={60}>
          <div className="flex items-center justify-between gap-2">
            <CossProgressLabel>Export data</CossProgressLabel>
            <CossProgressValue />
          </div>
          <CossProgressTrack>
            <CossProgressIndicator />
          </CossProgressTrack>
        </CossProgress>
      ),
      effect: (h) =>
        Progress(h, {
          props: { value: 60 },
          view: (progress) =>
            ProgressRoot(h, progress).children(
              h.div.class("flex items-center justify-between gap-2").children(
                ProgressLabel(h, progress).children("Export data"),
                ProgressValue(h, progress)
              ),
              ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("a custom max and value text", async () => {
    const result = await parity({
      reference: (
        <CossProgress max={512} value={502}>
          <div className="flex items-center justify-between gap-2">
            <CossProgressLabel>Upload</CossProgressLabel>
            <CossProgressValue>{(_formatted, value) => `${value} / 512`}</CossProgressValue>
          </div>
          <CossProgressTrack>
            <CossProgressIndicator />
          </CossProgressTrack>
        </CossProgress>
      ),
      effect: (h) =>
        Progress(h, {
          props: { value: 502, max: 512 },
          view: (progress) =>
            ProgressRoot(h, progress).children(
              h.div.class("flex items-center justify-between gap-2").children(
                ProgressLabel(h, progress).children("Upload"),
                ProgressValue(h, progress).children("502 / 512")
              ),
              ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("complete", async () => {
    const result = await parity({
      reference: <CossProgress aria-label="Done" value={100} />,
      effect: (h) =>
        Progress(h, {
          props: { value: 100 },
          view: (progress) => ProgressRoot(h, progress).attr("aria-label", "Done")
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("indeterminate", async () => {
    const result = await parity({
      reference: <CossProgress aria-label="Waiting" value={null} />,
      effect: (h) =>
        Progress(h, {
          props: { value: null },
          view: (progress) => ProgressRoot(h, progress).attr("aria-label", "Waiting")
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("every part with a class", async () => {
    const result = await parity({
      reference: (
        <CossProgress className="max-w-64" value={30}>
          <CossProgressLabel className="text-xs">Sync</CossProgressLabel>
          <CossProgressValue className="text-muted-foreground" />
          <CossProgressTrack className="h-2">
            <CossProgressIndicator className="bg-emerald-500" />
          </CossProgressTrack>
        </CossProgress>
      ),
      effect: (h) =>
        Progress(h, {
          props: { value: 30 },
          view: (progress) =>
            ProgressRoot(h, progress, { class: "max-w-64" }).children(
              ProgressLabel(h, progress, { class: "text-xs" }).children("Sync"),
              ProgressValue(h, progress, { class: "text-muted-foreground" }),
              ProgressTrack(h, progress, { class: "h-2" }).children(
                ProgressIndicator(h, progress, { class: "bg-emerald-500" })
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
          <CossProgress aria-labelledby="heading" value={40} />
          <CossProgress value={40}>
            <CossProgressLabel>Memory</CossProgressLabel>
          </CossProgress>
        </div>
      ),
      effect: (h) =>
        h.div.children(
          h.h2.id("heading").children("Disk"),
          Progress(h, {
            key: "disk",
            props: { value: 40 },
            view: (progress) => ProgressRoot(h, progress).attr("aria-labelledby", "heading")
          }),
          Progress(h, {
            key: "memory",
            props: { value: 40 },
            view: (progress) =>
              ProgressRoot(h, progress).children(Tooltip(h, { props: { open: false }, view: () => ProgressLabel(h, progress).children("Memory") }))
          })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })
})
