import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

export interface FrameOptions {
  readonly class?: string | undefined
}

/**
 * A tinted frame that groups a header, panels and a footer:
 * `Frame(h).children(FrameHeader(h).children(...), FramePanel(h).children(...))`.
 */
export const Frame = <Msg>(h: Html.H<Msg>, options: FrameOptions = {}) =>
  h.div
    .attr(
      "class",
      cn(
        "relative flex flex-col rounded-2xl bg-muted/72 p-1",
        "*:[[data-slot=frame-panel]+[data-slot=frame-panel]]:mt-1",
        options.class
      )
    )
    .attr("data-slot", "frame")

/** A raised panel inside a frame. Panels that follow each other are spaced apart: put no `<div>` around one. */
export const FramePanel = <Msg>(h: Html.H<Msg>, options: FrameOptions = {}) =>
  h.div
    .attr(
      "class",
      cn(
        "relative rounded-xl border bg-background bg-clip-padding p-5 shadow-xs/5 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        options.class
      )
    )
    .attr("data-slot", "frame-panel")

/** The frame's `<header>`, holding its title and description. */
export const FrameHeader = <Msg>(h: Html.H<Msg>, options: FrameOptions = {}) =>
  h.header.attr("class", cn("flex flex-col px-5 py-4", options.class)).attr("data-slot", "frame-panel-header")

/** The frame's heading, in its `FrameHeader`: `FrameTitle(h).children("Orders")`. */
export const FrameTitle = <Msg>(h: Html.H<Msg>, options: FrameOptions = {}) =>
  h.div.attr("class", cn("font-semibold text-sm", options.class)).attr("data-slot", "frame-panel-title")

/** A muted line under the `FrameTitle`: `FrameDescription(h).children("Every order this week")`. */
export const FrameDescription = <Msg>(h: Html.H<Msg>, options: FrameOptions = {}) =>
  h.div
    .attr("class", cn("text-muted-foreground text-sm", options.class))
    .attr("data-slot", "frame-panel-description")

/** The frame's `<footer>`, under its panels: `FrameFooter(h).children(...)`. */
export const FrameFooter = <Msg>(h: Html.H<Msg>, options: FrameOptions = {}) =>
  h.footer.attr("class", cn("px-5 py-4", options.class)).attr("data-slot", "frame-panel-footer")
