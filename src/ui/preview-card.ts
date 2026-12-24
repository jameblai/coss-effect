import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { PreviewCard } from "effect/ui/kit"
import { styled, type Styleable } from "#lib/element"
import { popupInBodyStyle } from "#lib/popup"

/** What a kit `PreviewCard`'s `view` closure receives. */
export type PreviewCardParts = Component.Headless.Parts<typeof PreviewCard>

interface ClassOption {
  readonly class?: string | undefined
}

/** The options of `PreviewCardTrigger`. */
export interface PreviewCardTriggerOptions<B> extends ClassOption {
  /** The caller's `h.a`, with its `href`, and an `id` when the card has several triggers. `h.a` when left out. */
  readonly element?: B | undefined
  /** Milliseconds the mouse rests on the link, or keyboard focus stays on it, before the card opens, 600 by default. */
  readonly delay?: number | undefined
  /** Milliseconds after the pointer leaves the link and the card before the card closes, 300 by default. */
  readonly closeDelay?: number | undefined
}

/**
 * The link the card previews. It has no look of its own: pass a styled
 * `h.a` as `element`, such as one with `buttonVariants({ variant: "ghost" })`:
 * `PreviewCardTrigger(h, previewCard, { element: h.a.attr("href", "/guides") }).children("Guides")`.
 *
 * A container that styles its direct children, such as a `CardFooter`, has to
 * hold the link itself, with no `<div>` around the link and the card. Call the
 * kit's `PreviewCard` around the container and return the container from its
 * view:
 * `PreviewCard(h, { props, onEmit, view: (previewCard) => CardFooter(h).children(PreviewCardTrigger(h, previewCard).children("Guides"), PreviewCardPopup(h, previewCard)?.children("A preview")) })`.
 */
export function PreviewCardTrigger<Msg>(
  h: Html.H<Msg>,
  previewCard: PreviewCardParts,
  options?: PreviewCardTriggerOptions<never>
): ReturnType<Html.H<Msg>["a"]["attr"]>
export function PreviewCardTrigger<Msg, B extends View.PartTarget<"a"> & Styleable>(
  h: Html.H<Msg>,
  previewCard: PreviewCardParts,
  options: PreviewCardTriggerOptions<B> & { readonly element: B }
): ReturnType<B["attr"]>
export function PreviewCardTrigger<Msg>(
  h: Html.H<Msg>,
  previewCard: PreviewCardParts,
  options: PreviewCardTriggerOptions<View.PartTarget<"a"> & Styleable> = {}
): unknown {
  return previewCard.trigger({
    element: styled(options.element ?? h.a, "preview-card-trigger", options.class) as never,
    delay: options.delay,
    closeDelay: options.closeDelay
  })
}

/**
 * The placement of this design, for the card's `props`:
 * `PreviewCard(h, { props: { open, ...previewCardDefaults }, ... })`.
 */
export const previewCardDefaults = { sideOffset: 4 } as const

/** The options of `PreviewCardPopup`. */
export interface PreviewCardPopupOptions<Msg> extends ClassOption {
  /** The caller's `h.div` for the card, for attributes of its own. */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
}

/**
 * The card, with the layers that place it. Chain its content:
 * `PreviewCardPopup(h, previewCard)?.children(h.p("A preview"))`.
 * `undefined` while the card is closed, unless its `keepMounted` prop is set.
 *
 * Where it shows is the card's own props: `side` (`"bottom"`), `align`
 * (`"center"`), `anchor` (the id of an element to place it against, the link
 * when left out) and `sideOffset`, which is `4` in this design: spread
 * `previewCardDefaults` into them. One card serves several links through their
 * ids: store the `triggerId` of `RequestedOpen`, pass it back as a prop, and
 * choose the content by `previewCard.triggerId`.
 */
export const PreviewCardPopup = <Msg>(
  h: Html.H<Msg>,
  previewCard: PreviewCardParts,
  options: PreviewCardPopupOptions<Msg> = {}
) => {
  const portal = previewCard.portal(h.div)
  if (portal === undefined) return undefined
  return previewCard
    .popup(
      styled(
        options.element ?? h.div,
        "preview-card-content",
        "relative flex w-64 origin-(--transform-origin) text-balance rounded-lg border bg-popover not-dark:bg-clip-padding p-4 text-popover-foreground text-sm shadow-lg/5 transition-[scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:scale-98 data-starting-style:scale-98 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        options.class
      )
    )
    .forward((popup) =>
      portal.children(
        previewCard
          .positioner(
            h.div
              .class("z-50")
              .attrs({ "data-slot": "preview-card-positioner", hidden: previewCard.mounted ? undefined : "" })
              // Sizes the positioner to the card: the kit's portal has no width to shrink it into.
              .style({ ...popupInBodyStyle, width: "max-content", pointerEvents: previewCard.open ? undefined : "none" })
          )
          .children(popup)
      )
    )
}

export {
  PreviewCardPopup as HoverCardContent,
  PreviewCardTrigger as HoverCardTrigger
}
