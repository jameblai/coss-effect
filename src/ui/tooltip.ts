import { type ClassOption, type ElementOf, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { popupInBody } from "#lib/popup"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Tooltip } from "effect/ui/kit"

/** What a `Tooltip`'s `view` closure receives. */
export type TooltipParts = Component.Headless.Parts<typeof Tooltip>

/** The placement of this design, for the tooltip's `props`: `Tooltip(h, { props: { ...tooltipDefaults, open }, ... })`. */
export const tooltipDefaults = { sideOffset: 4 } as const

/**
 * The element the tooltip describes, a `<button>` without a look of its own:
 * `Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Save")`.
 * For a link, pass an `h.a` as `element`.
 * When there are several, give each an `id` through `element`.
 *
 * In a container that styles its children, such as a `Group`, call `Tooltip`
 * around the container and return the container from its `view`.
 */
export const TooltipTrigger = <Msg, E extends Styleable<"button" | "a"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  tooltip.trigger(
    styled(elementOr(options.element, h.button.attr("type", "button")), "tooltip-trigger", options.class)
  )

// It stays displayed for the length of the popup's exit, and slides to the next trigger. The popup takes the size of
// its new text at once, so above and to the left of the triggers the positioner slides only along their side: the edge
// that faces the trigger stays put.
const positionerMotion =
  "transition-[display,overlay] transition-discrete data-moved:transition-[top,left,display,overlay] data-moved:data-[side=top]:transition-[left,display,overlay] data-moved:data-[side=inline-end]:transition-[top,display,overlay] data-moved:data-[side=inline-start]:transition-[top,display,overlay] data-moved:data-[side=left]:transition-[top,display,overlay] has-data-instant:transition-none!"

/**
 * The bubble: `TooltipPopup(h, tooltip).children("Saves the draft")`. Draw it
 * whether the tooltip is open or not. An `element` is for attributes of the
 * bubble itself, as what is chained reaches the content inside it.
 */
export const TooltipPopup = <Msg>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> = {}
) =>
  styled(
    h.div,
    "tooltip-viewport",
    "relative size-full overflow-clip px-(--viewport-inline-padding) py-1 [--viewport-inline-padding:--spacing(2)]"
  ).forward((viewport) =>
    tooltip
      // Without a `data-slot`: it stays beside the trigger, where a group's selectors would count it as a control.
      .positioner(
        h.div.class(popupInBody, "z-50 max-w-(--available-width) overflow-visible bg-transparent", positionerMotion)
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

export { TooltipPopup as TooltipContent }
