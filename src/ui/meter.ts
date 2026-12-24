import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Meter } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What a kit `Meter`'s `view` closure receives. */
export type MeterParts = Component.Headless.Parts<typeof Meter>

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
 * The meter: a column for a label row and the track. Draw it in a kit
 * `Meter`'s `view`. Without children it draws the track and its fill:
 * `MeterRoot(h, meter).attr("aria-label", "Storage")`. With children, it
 * draws only those: `MeterRoot(h, meter).children(MeterTrack(h, meter).children(MeterIndicator(h, meter)))`.
 */
export const MeterRoot = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter
    .root(h.div.class(cn("flex w-full flex-col gap-2", options.class)))
    .forward((root) =>
      root.content !== undefined && root.content.length > 0
        ? root
        : root.children(MeterTrack(h, meter).children(MeterIndicator(h, meter)))
    )

/** The meter's name, as text the meter points at. */
export const MeterLabel = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter.label(h.span.class(cn("font-medium text-foreground text-sm", options.class)).attr("data-slot", "meter-label"))

/** The rail the fill runs along. Chain `MeterIndicator` into it. */
export const MeterTrack = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter.track(
    h.div.class(cn("block h-2 w-full overflow-hidden bg-input", options.class)).attr("data-slot", "meter-track")
  )

/** The fill, as wide as the value's share of the range. */
export const MeterIndicator = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter.indicator(
    h.div
      .class(cn("bg-primary transition-all duration-500", options.class))
      .attr("data-slot", "meter-indicator")
      // Set in `forward`, after the kit's rounded width: the exact share of the range.
      .forward((node) => node.attr("style", exactWidth(node.elementAttrs["style"], meter.percentage)))
  )

/** The value as text, the percentage unless you chain your own: `MeterValue(h, meter).children("3 / 5")`. */
export const MeterValue = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter.value(
    h.span.class(cn("text-foreground text-sm tabular-nums", options.class)).attr("data-slot", "meter-value")
  )
