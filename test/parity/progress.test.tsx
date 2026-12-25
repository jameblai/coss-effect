import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "#ui/progress"
import {
  Progress as CossProgress,
  ProgressIndicator as CossProgressIndicator,
  ProgressLabel as CossProgressLabel,
  ProgressTrack as CossProgressTrack,
  ProgressValue as CossProgressValue
} from "@coss/ui/components/progress"
import { Progress } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { parity } from "../support/parity.tsx"

// Every line of the `rendered` below is about the hidden mark that ends the bar for one screen reader:
// the kit hides it its own way, and it takes no room. The last one also has the fill's width, which the kit
// writes to 3 decimals of a percent.
describe("progress", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("default children, with an aria-label", async () => {
    const result = await parity({
      reference: <CossProgress aria-label="Loading progress" value={20} />,
      effect: (h) =>
        Progress(h, {
          props: { value: 20 },
          view: (progress) => ProgressRoot(h, progress).attr("aria-label", "Loading progress")
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "progress > span: bottom, inset-block-end "799px" is "801px"",
        "progress > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: clip-path "inset(50%)" is "none"",
        "progress > span: inset-inline-end, right "1279px" is "1281px"",
        "progress > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "progress > span: position "fixed" is "absolute"",
        "progress > span: user-select "auto" is "none"",
        "progress > span: box 0,0 1×1 is -1,-1 1×1",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "progress > span: bottom, inset-block-end "799px" is "801px"",
        "progress > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: clip-path "inset(50%)" is "none"",
        "progress > span: inset-inline-end, right "1279px" is "1281px"",
        "progress > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "progress > span: position "fixed" is "absolute"",
        "progress > span: user-select "auto" is "none"",
        "progress > span: box 0,0 1×1 is -1,-1 1×1",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "progress > span: bottom, inset-block-end "799px" is "801px"",
        "progress > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: clip-path "inset(50%)" is "none"",
        "progress > span: inset-inline-end, right "1279px" is "1281px"",
        "progress > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "progress > span: position "fixed" is "absolute"",
        "progress > span: user-select "auto" is "none"",
        "progress > span: box 0,0 1×1 is -1,-1 1×1",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "progress > span: bottom, inset-block-end "799px" is "801px"",
        "progress > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: clip-path "inset(50%)" is "none"",
        "progress > span: inset-inline-end, right "1279px" is "1281px"",
        "progress > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "progress > span: position "fixed" is "absolute"",
        "progress > span: user-select "auto" is "none"",
        "progress > span: box 0,0 1×1 is -1,-1 1×1",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "progress > span: bottom, inset-block-end "799px" is "801px"",
        "progress > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: clip-path "inset(50%)" is "none"",
        "progress > span: inset-inline-end, right "1279px" is "1281px"",
        "progress > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "progress > span: position "fixed" is "absolute"",
        "progress > span: user-select "auto" is "none"",
        "progress > span: box 0,0 1×1 is -1,-1 1×1",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "progress > span: bottom, inset-block-end "799px" is "801px"",
        "progress > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: clip-path "inset(50%)" is "none"",
        "progress > span: inset-inline-end, right "1279px" is "1281px"",
        "progress > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "progress > span: position "fixed" is "absolute"",
        "progress > span: user-select "auto" is "none"",
        "progress > span: box 0,0 1×1 is -1,-1 1×1",
      ]
    `)
  })

  it("dark, with a label, a value and a third of the range", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity({
      reference: (
        <CossProgress className="p-4" max={3} value={1}>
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
          props: { value: 1, max: 3 },
          view: (progress) =>
            ProgressRoot(h, progress, { class: "p-4" }).children(
              h.div.class("flex items-center justify-between gap-2").children(
                ProgressLabel(h, progress).children("Export data"),
                ProgressValue(h, progress)
              ),
              ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "progress > progress-track > progress-indicator: inline-size, width "416px" is "415.984px"",
        "progress > progress-track > progress-indicator: perspective-origin "208px 3px" is "207.984px 3px"",
        "progress > progress-track > progress-indicator: transform-origin "208px 3px" is "207.992px 3px"",
        "progress > span: bottom, inset-block-end "799px" is "785px"",
        "progress > span: clip "auto" is "rect(0px, 0px, 0px, 0px)"",
        "progress > span: clip-path "inset(50%)" is "none"",
        "progress > span: inset-block-start, inset-inline-start, left, top "0px" is "16px"",
        "progress > span: inset-inline-end, right "1279px" is "1265px"",
        "progress > span: margin-block-end, margin-block-start, margin-bottom, margin-inline-end, margin-inline-start, margin-left, margin-right, margin-top "0px" is "-1px"",
        "progress > span: position "fixed" is "absolute"",
        "progress > span: user-select "auto" is "none"",
        "progress > span: box 0,0 1×1 is 15,15 1×1",
      ]
    `)
  })
})
