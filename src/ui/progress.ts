import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Progress } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What a kit `Progress`'s `view` closure receives. */
export type ProgressParts = Component.Headless.Parts<typeof Progress>

/** The inline style with its `width` set to the unrounded percentage. */
const exactWidth = (style: string | undefined, percentage: number): string =>
  [
    ...(style ?? "").split(";").filter((declaration) => declaration.trim() !== "" && !/^\s*width\s*:/.test(declaration)),
    `width:${percentage}%`
  ].join(";")

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The progress bar: a column for a label row and the track. Draw it in a kit
 * `Progress`'s `view`. Without children it draws the track and its fill:
 * `ProgressRoot(h, progress).attr("aria-label", "Loading")`. With children,
 * it draws only those: `ProgressRoot(h, progress).children(ProgressTrack(h, progress).children(ProgressIndicator(h, progress)))`.
 */
export const ProgressRoot = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress
    .root(h.div.class(cn("flex w-full flex-col gap-2", options.class)).attr("data-slot", "progress"))
    .attr(
      "aria-valuetext",
      progress.status === "indeterminate" && progress.valueText === undefined ? "indeterminate progress" : progress.valueText
    )
    .forward((root) =>
      root.content !== undefined && root.content.length > 0
        ? root
        : root.children(ProgressTrack(h, progress).children(ProgressIndicator(h, progress)))
    )

/** The bar's name, as text the bar points at. */
export const ProgressLabel = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress.label(h.span.class(cn("font-medium text-sm", options.class)).attr("data-slot", "progress-label"))

/** The rail the fill runs along. Chain `ProgressIndicator` into it. */
export const ProgressTrack = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress.track(
    h.div
      .class(cn("block h-1.5 w-full overflow-hidden rounded-full bg-input", options.class))
      .attr("data-slot", "progress-track")
  )

/** The fill, as wide as the value's share of the range. */
export const ProgressIndicator = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress.indicator(
    h.div
      .class(cn("bg-primary transition-all duration-500", options.class))
      .attr("data-slot", "progress-indicator")
      // Set in `forward`, after the kit's rounded width: the exact share of the range.
      .forward((node) =>
        progress.percentage === null
          ? node
          : node.attr("style", exactWidth(node.elementAttrs["style"], progress.percentage))
      )
  )

/** The value as text, the percentage unless you chain your own: `ProgressValue(h, progress).children("3 of 5")`. */
export const ProgressValue = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress.value(h.span.class(cn("text-sm tabular-nums", options.class)).attr("data-slot", "progress-value"))
