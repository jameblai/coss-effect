import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { popupInBody } from "#lib/popup"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { PreviewCard } from "effect/ui/kit"

/** What a `PreviewCard`'s `view` closure receives. */
export type PreviewCardParts = Component.Headless.Parts<typeof PreviewCard>

/**
 * The placement of this design, for the card's `props`:
 * `PreviewCard(h, { props: { ...previewCardDefaults, open }, ... })`.
 */
export const previewCardDefaults = { sideOffset: 4 } as const

/**
 * The link the card previews, without a look of its own. Pass an `h.a` with
 * its `href` as `element`, and with an `id` when there are several:
 * `PreviewCardTrigger(h, previewCard, { element: h.a.attr("href", "/guides") }).children("Guides")`.
 */
export const PreviewCardTrigger = <Msg, E extends Styleable<"a"> = Html.H<Msg>["a"]>(
  h: Html.H<Msg>,
  previewCard: PreviewCardParts,
  options: ClassOption & ElementOption<E> & {
    /** How long the mouse or the keyboard focus rests on the link before the card opens, in milliseconds. 600 unless set. */
    readonly delay?: number | undefined
    /** How long the card stays after the pointer has left it and the link, in milliseconds. 300 unless set. */
    readonly closeDelay?: number | undefined
  } = {}
): ReturnType<E["attr"]> =>
  previewCard.trigger({
    element: styled(elementOr(options.element, h.a), "preview-card-trigger", options.class),
    delay: options.delay,
    closeDelay: options.closeDelay
  })

/**
 * The card, with the layers that place it. `undefined` while it is closed:
 * `PreviewCardPopup(h, previewCard)?.children(h.p("A preview"))`.
 *
 * For several links, store the `triggerId` of `RequestedOpen`, pass it back as
 * a prop and choose the content by `previewCard.triggerId`.
 */
export const PreviewCardPopup = <Msg>(h: Html.H<Msg>, previewCard: PreviewCardParts, options: ClassOption = {}) => {
  const portal = previewCard.portal(h.div.class(popupInBody))
  if (portal === undefined) return undefined
  return previewCard
    .popup(
      styled(
        h.div,
        "preview-card-content",
        "relative flex w-64 origin-(--transform-origin) text-balance rounded-lg border bg-popover not-dark:bg-clip-padding p-4 text-popover-foreground text-sm shadow-lg/5 transition-[scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:scale-98 data-starting-style:scale-98 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        options.class
      )
    )
    .forward((popup) =>
      portal.children(
        previewCard.positioner(styled(h.div, "preview-card-positioner", "z-50 w-max")).children(popup)
      )
    )
}

export { PreviewCardPopup as HoverCardContent, PreviewCardTrigger as HoverCardTrigger }
