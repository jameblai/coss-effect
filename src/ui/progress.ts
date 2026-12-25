import { type ClassOption, styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Progress } from "effect/ui/kit"

/** What a `Progress`'s `view` closure receives. */
export type ProgressParts = Component.Headless.Parts<typeof Progress>

/**
 * A progress bar, with its track and fill unless you give it children:
 * `ProgressRoot(h, progress).attr("aria-label", "Uploading")`. With a label:
 * `ProgressRoot(h, progress).children(ProgressLabel(h, progress).children("Uploading"), ProgressTrack(h, progress).children(ProgressIndicator(h, progress)))`.
 */
export const ProgressRoot = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress
    .root(styled(h.div, "progress", "flex w-full flex-col gap-2", options.class))
    // In `forward`, to see the children the caller chains.
    .forward((root) =>
      root.content?.length ? root : root.children(ProgressTrack(h, progress).children(ProgressIndicator(h, progress)))
    )

export const ProgressLabel = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress.label(styled(h.span, "progress-label", "font-medium text-sm", options.class))

/** The rail that holds the `ProgressIndicator`. */
export const ProgressTrack = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress.track(
    styled(h.div, "progress-track", "block h-1.5 w-full overflow-hidden rounded-full bg-input", options.class)
  )

/** The fill, as wide as the value's share of the range. */
export const ProgressIndicator = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress.indicator(styled(h.div, "progress-indicator", "bg-primary transition-all duration-500", options.class))

/** The value as text: the percentage, unless you chain your own. */
export const ProgressValue = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress.value(styled(h.span, "progress-value", "text-sm tabular-nums", options.class))
