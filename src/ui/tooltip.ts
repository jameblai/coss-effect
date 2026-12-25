import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Tooltip } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"
import { popupInBody } from "#lib/popup"

/** What a kit `Tooltip`'s `view` closure receives. */
export type TooltipParts = Component.Headless.Parts<typeof Tooltip>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The placement of this design, for the tooltip's `props`:
 * `Tooltip(h, { props: { open, ...tooltipDefaults }, ... })`.
 */
export const tooltipDefaults = { sideOffset: 4 } as const

/**
 * The element the tooltip describes: a `<button>`, or the caller's own
 * `element`, such as `h.a.attr("href", "/docs")` or, with several triggers,
 * `h.button.id("bold")`. It has no look of its own. Pass it to `Button` for one:
 * `Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me")`.
 */
export const TooltipTrigger = <
  Msg,
  B extends View.PartTarget<"button" | "a"> & Styleable = ReturnType<Html.H<Msg>["button"]["attr"]>
>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: ClassOption & { readonly element?: B | undefined } = {}
): ReturnType<B["attr"]> =>
  tooltip.trigger(
    styled(options.element ?? h.button.attr("type", "button"), "tooltip-trigger", options.class) as B
  ) as ReturnType<B["attr"]>

// It stays displayed for the length of the popup's exit, and slides to the next trigger. The popup takes the size of
// its new text at once, so above and to the left of the triggers the positioner slides only along their side: the
// edge that faces the trigger stays put.
const positionerMotion =
  "transition-[display,overlay] transition-discrete data-moved:transition-[top,left,display,overlay] data-moved:data-[side=top]:transition-[left,display,overlay] data-moved:data-[side=inline-end]:transition-[top,display,overlay] data-moved:data-[side=inline-start]:transition-[top,display,overlay] data-moved:data-[side=left]:transition-[top,display,overlay] has-data-instant:transition-none!"

/** The options of a `TooltipPopup`. */
export interface TooltipPopupOptions<Msg> extends ClassOption {
  /**
   * The caller's `h.div` for the popup itself, to give it attributes: what
   * `.children(...)` reaches is the content inside it.
   */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
}

/**
 * The tooltip's bubble, with the positioner that places it. Chain its content:
 * `TooltipPopup(h, tooltip).children("Helpful hint")`. Draw it whether the
 * tooltip is open or not: the kit hides it while it is closed.
 *
 * Where it shows is the tooltip's own props: `side` (`"top"`), `align`
 * (`"center"`), `anchor` and `sideOffset`, which is `4` in this design: spread
 * `tooltipDefaults` into them. One tooltip serves several triggers through
 * their ids: store the `triggerId` of `RequestedOpen`, pass it back as a prop,
 * and choose the content by `tooltip.triggerId`. In a toolbar of tooltips, the
 * kit's `TooltipProvider` around them opens the next one without its delay.
 *
 * In a container that styles its direct children, such as a `Group`, call the
 * kit's `Tooltip` around the container and return the container from its view,
 * instead of a `<div>` around the trigger and the popup. The positioner has no
 * `data-slot`, as it stays in the page beside its trigger and such containers
 * select on the ones of their children.
 */
export const TooltipPopup = <Msg>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: TooltipPopupOptions<Msg> = {}
) =>
  h.div
    .class(
      "relative size-full overflow-clip px-(--viewport-inline-padding) py-1 [--viewport-inline-padding:--spacing(2)]"
    )
    .attr("data-slot", "tooltip-viewport")
    .forward((viewport) =>
      tooltip
        .positioner(
          h.div
            .class(cn(
              popupInBody,
              "z-50 max-w-(--available-width) overflow-visible bg-transparent",
              positionerMotion
            ))
        )
        .children(
          tooltip
            .popup(
              styled(
                options.element ?? h.div,
                "tooltip-popup",
                "relative flex origin-(--transform-origin) text-balance rounded-md border bg-popover not-dark:bg-clip-padding text-popover-foreground text-xs shadow-md/5 transition-[scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-md)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-closed:scale-98 starting:scale-98 data-closed:opacity-0 starting:opacity-0 data-instant:duration-0 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
                options.class
              )
            )
            .children(viewport)
        )
    )

/** Another name for `TooltipPopup`. */
export { TooltipPopup as TooltipContent }
