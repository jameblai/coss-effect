import {
  Progress as CossProgress,
  ProgressIndicator as CossProgressIndicator,
  ProgressLabel as CossProgressLabel,
  ProgressTrack as CossProgressTrack,
  ProgressValue as CossProgressValue
} from "@coss/ui/components/progress"
import { Progress } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "#ui/progress"
import { parity } from "../support/parity.tsx"

/**
 * The visually hidden `<span>` the kit appends to the root, so NVDA reads the
 * label, is hidden with the kit's own inline style (`position: absolute`,
 * `clip`, `margin: -1px`, `user-select: none`) where Base UI uses
 * `position: fixed` and `clip-path`. The kit draws that node itself, so the
 * port can't restyle it; every case pins the same lines, and nothing else.
 */
const hiddenLabelRendered = [
  "progress > span: bottom, inset-block-end \"799px\" is \"801px\"",
  "progress > span: clip \"auto\" is \"rect(0px, 0px, 0px, 0px)\"",
  "progress > span: clip-path \"inset(50%)\" is \"none\"",
  "progress > span: inset-inline-end, right \"1279px\" is \"1281px\"",
  "progress > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top \"0px\" is \"-1px\"",
  "progress > span: position \"fixed\" is \"absolute\"",
  "progress > span: user-select \"auto\" is \"none\"",
  "progress > span: box 0,0 1×1 is -1,-1 1×1"
]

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
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "progress: aria-labelledby (absent) is "(missing)"",
        "progress > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: style clip-path "inset(50%)" is (absent)",
        "progress > span: style left "0px" is (absent)",
        "progress > span: style margin "0px" is "-1px"",
        "progress > span: style position "fixed" is "absolute"",
        "progress > span: style top "0px" is (absent)",
        "progress > span: style user-select (absent) is "none"",
      ]
    `)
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
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "progress > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: style clip-path "inset(50%)" is (absent)",
        "progress > span: style left "0px" is (absent)",
        "progress > span: style margin "0px" is "-1px"",
        "progress > span: style position "fixed" is "absolute"",
        "progress > span: style top "0px" is (absent)",
        "progress > span: style user-select (absent) is "none"",
      ]
    `)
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
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "progress > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: style clip-path "inset(50%)" is (absent)",
        "progress > span: style left "0px" is (absent)",
        "progress > span: style margin "0px" is "-1px"",
        "progress > span: style position "fixed" is "absolute"",
        "progress > span: style top "0px" is (absent)",
        "progress > span: style user-select (absent) is "none"",
      ]
    `)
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
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "progress: aria-labelledby (absent) is "(missing)"",
        "progress > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: style clip-path "inset(50%)" is (absent)",
        "progress > span: style left "0px" is (absent)",
        "progress > span: style margin "0px" is "-1px"",
        "progress > span: style position "fixed" is "absolute"",
        "progress > span: style top "0px" is (absent)",
        "progress > span: style user-select (absent) is "none"",
      ]
    `)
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
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "progress: aria-labelledby (absent) is "(missing)"",
        "progress > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: style clip-path "inset(50%)" is (absent)",
        "progress > span: style left "0px" is (absent)",
        "progress > span: style margin "0px" is "-1px"",
        "progress > span: style position "fixed" is "absolute"",
        "progress > span: style top "0px" is (absent)",
        "progress > span: style user-select (absent) is "none"",
      ]
    `)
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
    expect(result.rendered).toEqual(hiddenLabelRendered)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "progress > span: style clip (absent) is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: style clip-path "inset(50%)" is (absent)",
        "progress > span: style left "0px" is (absent)",
        "progress > span: style margin "0px" is "-1px"",
        "progress > span: style position "fixed" is "absolute"",
        "progress > span: style top "0px" is (absent)",
        "progress > span: style user-select (absent) is "none"",
      ]
    `)
  })
})
