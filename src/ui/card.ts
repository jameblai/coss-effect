import type { Html } from "effect/ui/html"
import { type Styleable, styled } from "#lib/element"

export interface CardOptions {
  readonly class?: string | undefined
}

/**
 * A part of a card: a `<div>` unless `element` gives another builder to
 * style, which keeps its own tag, attributes and `data-slot`.
 */
export interface CardPart {
  <Msg>(h: Html.H<Msg>, options?: CardOptions): ReturnType<Html.H<Msg>["div"]["attr"]>
  <Msg, E extends Styleable>(h: Html.H<Msg>, options: CardOptions & { readonly element: E }): ReturnType<E["attr"]>
}

const cardPart = (slot: string, base: string): CardPart =>
  (<Msg>(h: Html.H<Msg>, options: CardOptions & { readonly element?: Styleable | undefined } = {}) =>
    styled(options.element ?? h.div, slot, base, options.class)) as CardPart

/**
 * A card. Chain its header, panel and footer:
 * `Card(h).children(CardHeader(h).children(CardTitle(h).children("Title")), CardPanel(h).children(...))`.
 *
 * Its header, panel and footer have to be its own children, with no `<div>`
 * around them. A kit component with a popup goes around the part that holds
 * its trigger, or around the whole card: see `CardFooter`.
 */
export const Card = cardPart(
  "card",
  "relative flex flex-col rounded-2xl border bg-card not-dark:bg-clip-padding text-card-foreground shadow-xs/5 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]"
)

/**
 * A tinted frame around one or more cards, with its own header and footer:
 * `CardFrame(h).children(CardFrameHeader(h).children(...), Card(h).children(...))`.
 * The first and the last of its children are drawn apart, so each card is a
 * child of the frame itself, and a popup goes inside a card, not beside it.
 */
export const CardFrame = cardPart(
  "card-frame",
  "relative flex flex-col rounded-2xl border bg-card not-dark:bg-clip-padding text-card-foreground shadow-xs/5 [--clip-bottom:-1rem] [--clip-top:-1rem] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:bg-muted/72 before:shadow-[0_1px_--theme(--color-black/4%)] has-data-[slot=table-container]:not-has-[[popover]_[data-slot=table-container]]:overflow-hidden has-[>[data-slot=table-container]]:overflow-hidden *:data-[slot=card]:-m-px *:data-[slot=table-container]:-m-px *:data-[slot=table-container]:w-[calc(100%+2px)] *:not-first:data-[slot=card]:rounded-t-xl *:not-last:data-[slot=card]:rounded-b-xl *:data-[slot=card]:bg-clip-padding *:data-[slot=card]:shadow-none *:data-[slot=card]:before:hidden *:not-first:data-[slot=card]:before:rounded-t-[calc(var(--radius-xl)-1px)] *:not-last:data-[slot=card]:before:rounded-b-[calc(var(--radius-xl)-1px)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)] *:data-[slot=card]:[clip-path:inset(var(--clip-top)_1px_var(--clip-bottom)_1px_round_calc(var(--radius-2xl)-1px))] *:data-[slot=card]:last:[--clip-bottom:1px] *:data-[slot=card]:first:[--clip-top:1px]"
)

/** The frame's header: title, description and an optional `CardFrameAction`. */
export const CardFrameHeader = cardPart(
  "card-frame-header",
  "relative flex grid auto-rows-min grid-rows-[auto_auto] flex-col items-start gap-x-4 px-6 py-4 has-[>[data-slot=card-frame-action]]:grid-cols-[1fr_auto]"
)

/** The frame's heading: `CardFrameTitle(h).children("Members")`. Goes in a `CardFrameHeader`. */
export const CardFrameTitle = cardPart("card-frame-title", "self-center font-semibold text-sm")

/** A muted line under the `CardFrameTitle`: `CardFrameDescription(h).children("Who can see this")`. */
export const CardFrameDescription = cardPart("card-frame-description", "self-center text-muted-foreground text-sm")

/** Actions at the end of the frame's header, beside the title and description. */
export const CardFrameAction = cardPart(
  "card-frame-action",
  "col-start-2 nth-3:row-span-2 nth-3:row-start-1 inline-flex self-center justify-self-end"
)

/** The frame's last row, under its cards: `CardFrameFooter(h).children(...)`. */
export const CardFrameFooter = cardPart("card-frame-footer", "px-6 py-4")

/**
 * The card's header: title, description and an optional `CardAction`,
 * `CardHeader(h).children(CardTitle(h).children("Title"), CardDescription(h).children("Description"))`.
 */
export const CardHeader = cardPart(
  "card-header",
  "grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 p-6 in-[[data-slot=card]:has(>[data-slot=card-panel])]:not-in-[[data-slot=card]_[popover]]:pb-4 in-[[popover]_[data-slot=card]:has(>[data-slot=card-panel])]:pb-4 has-[>[data-slot=card-action]]:grid-cols-[1fr_auto]"
)

/**
 * The card's heading, a `<div>` unless `element` gives a real one:
 * `CardTitle(h, { element: h.h2 }).children("Title")`.
 */
export const CardTitle = cardPart("card-title", "font-heading font-semibold text-lg leading-none")

/** One or two muted lines under the `CardTitle`. */
export const CardDescription = cardPart("card-description", "text-muted-foreground text-sm")

/** Actions at the end of the card's header, beside the title and description. */
export const CardAction = cardPart(
  "card-action",
  "col-start-2 row-span-2 row-start-1 inline-flex self-start justify-self-end"
)

/** The card's body. Also exported as `CardContent`. */
export const CardPanel = cardPart(
  "card-panel",
  "flex-1 p-6 in-[[data-slot=card]:has(>[data-slot=card-header]:not(.border-b))]:not-in-[[data-slot=card]_[popover]]:pt-0 in-[[popover]_[data-slot=card]:has(>[data-slot=card-header]:not(.border-b))]:pt-0 in-[[data-slot=card]:has(>[data-slot=card-footer]:not(.border-t))]:not-in-[[data-slot=card]_[popover]]:pb-0 in-[[popover]_[data-slot=card]:has(>[data-slot=card-footer]:not(.border-t))]:pb-0"
)

/**
 * The card's last row: `CardFooter(h).children(Button(h).children("Save"))`.
 *
 * It lays out its own children, so call a kit component with a popup around
 * the footer and return the footer from its view, instead of a `<div>` around
 * the trigger and the popup:
 * `Dialog(h, { props, onEmit, view: (dialog) => CardFooter(h).children(DialogTrigger(h, dialog).children("Open"), DialogPopup(h, dialog)?.children(...)) })`.
 */
export const CardFooter = cardPart(
  "card-footer",
  "flex items-center p-6 in-[[data-slot=card]:has(>[data-slot=card-panel])]:not-in-[[data-slot=card]_[popover]]:pt-4 in-[[popover]_[data-slot=card]:has(>[data-slot=card-panel])]:pt-4"
)

/** `CardPanel` under another name. */
export const CardContent = CardPanel
