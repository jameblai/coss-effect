import { cn } from "#lib/cn"
import { type ClassOption, styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Meter } from "effect/ui/kit"

/** What a `Meter`'s `view` closure receives. */
export type MeterParts = Component.Headless.Parts<typeof Meter>

/**
 * A meter, with its track and fill unless you give it children:
 * `MeterRoot(h, meter).attr("aria-label", "Storage")`. With a label:
 * `MeterRoot(h, meter).children(MeterLabel(h, meter).children("Storage"), MeterTrack(h, meter).children(MeterIndicator(h, meter)))`.
 */
export const MeterRoot = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter
    .root(h.div.class(cn("flex w-full flex-col gap-2", options.class)))
    // In `forward`, to see the children the caller chains.
    .forward((root) =>
      root.content?.length ? root : root.children(MeterTrack(h, meter).children(MeterIndicator(h, meter)))
    )

export const MeterLabel = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter.label(styled(h.span, "meter-label", "font-medium text-foreground text-sm", options.class))

/** The rail that holds the `MeterIndicator`. */
export const MeterTrack = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter.track(styled(h.div, "meter-track", "block h-2 w-full overflow-hidden bg-input", options.class))

/** The fill, as wide as the value's share of the range. */
export const MeterIndicator = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter.indicator(styled(h.div, "meter-indicator", "bg-primary transition-all duration-500", options.class))

/** The value as text: the percentage, unless you chain your own. */
export const MeterValue = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter.value(styled(h.span, "meter-value", "text-foreground text-sm tabular-nums", options.class))
