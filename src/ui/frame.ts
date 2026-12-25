import { type ClassOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

/**
 * A tinted frame around a header, panels and a footer:
 * `Frame(h).children(FrameHeader(h).children(...), FramePanel(h).children(...))`.
 * Panels that follow each other are spaced apart, so put no element around one.
 */
export const Frame = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.div,
    "frame",
    "relative flex flex-col rounded-2xl bg-muted/72 p-1",
    "*:[[data-slot=frame-panel]+[data-slot=frame-panel]]:mt-1",
    options.class
  )

/** A raised panel. A frame holds one or more. */
export const FramePanel = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.div,
    "frame-panel",
    "relative rounded-xl border bg-background bg-clip-padding p-5 shadow-xs/5 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
    options.class
  )

/** The top of the frame, around its title and description. */
export const FrameHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.header, "frame-panel-header", "flex flex-col px-5 py-4", options.class)

export const FrameTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.div, "frame-panel-title", "font-semibold text-sm", options.class)

export const FrameDescription = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.div, "frame-panel-description", "text-muted-foreground text-sm", options.class)

export const FrameFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.footer, "frame-panel-footer", "px-5 py-4", options.class)
