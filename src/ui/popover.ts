import {
  type ClassOption,
  type ElementOf,
  type ElementOption,
  elementOr,
  type HeadingTag,
  type Styleable,
  styled
} from "#lib/element"
import { popupInBody } from "#lib/popup"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Popover } from "effect/ui/kit"

/** What a `Popover`'s `view` closure receives. */
export type PopoverParts = Component.Headless.Parts<typeof Popover>

/** The placement of this design, for the popover's `props`: `Popover(h, { props: { open, ...popoverDefaults }, ... })`. */
export const popoverDefaults = { sideOffset: 4 } as const

/**
 * The button that opens the popover, without a look of its own:
 * `Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open")`.
 * When there are several, give each an `id` through `element`.
 *
 * In a container that styles its children, such as a `CardFooter`, call
 * `Popover` around the container and return the container from its `view`.
 */
export const PopoverTrigger = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  popover: PopoverParts,
  options: ClassOption & ElementOption<E> & {
    /** Opens the popover once the mouse has rested on the trigger for `delay`. */
    readonly openOnHover?: boolean | undefined
    /** In milliseconds, 300 unless set. */
    readonly delay?: number | undefined
    /** How long a popover opened by hover stays after the pointer has left, in milliseconds. 0 unless set. */
    readonly closeDelay?: number | undefined
    /** Takes no press and no hover. Inside a `Button`, pass `disabled` to the `Button` too. */
    readonly disabled?: boolean | undefined
  } = {}
): ReturnType<E["attr"]> =>
  popover.trigger({
    element: styled(elementOr(options.element, h.button), "popover-trigger", options.class),
    openOnHover: options.openOnHover,
    delay: options.delay,
    closeDelay: options.closeDelay,
    disabled: options.disabled
  })

// The kit sizes the positioner to the popup and adds the gap to the trigger as padding. Above and to the left of
// the trigger, the popup is held at the far end of the positioner, which slides only along the trigger's side, so
// the edge that faces the trigger stays put while the popup resizes. The last class keeps `data-instant` over the
// ones that name a side.
const positionerEdge =
  "box-content data-[side=inline-start]:grid data-[side=left]:grid data-[side=top]:grid data-[side=top]:content-end data-[side=inline-start]:justify-end data-[side=left]:justify-end data-[side=inline-end]:transition-[top] data-[side=inline-start]:transition-[top] data-[side=left]:transition-[top] data-[side=top]:transition-[left] data-instant:transition-none!"

/**
 * The popover's box, with the layers that place it. `undefined` while the
 * popover is closed:
 * `PopoverPopup(h, popover)?.children(PopoverTitle(h, popover).children("Title"))`.
 * An `element` is for attributes of the box itself, such as an `aria-label`,
 * as what is chained reaches the content inside it.
 *
 * For several triggers, store the `triggerId` of `RequestedOpen`, pass it back
 * as a prop and choose the content by `popover.triggerId`: the box resizes as
 * it moves between them.
 */
export const PopoverPopup = <Msg>(
  h: Html.H<Msg>,
  popover: PopoverParts,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> & {
    /** The small, tight look of a tooltip, for a popover that only explains something. */
    readonly tooltipStyle?: boolean | undefined
  } = {}
) => {
  const portal = popover.portal(h.div.class(popupInBody))
  if (portal === undefined) return undefined
  return popover
    .viewport(
      styled(
        h.div,
        "popover-viewport",
        "relative size-full max-h-(--available-height) overflow-clip px-(--viewport-inline-padding) py-4 [--viewport-inline-padding:--spacing(4)] has-data-[slot=calendar]:not-has-[>*_[data-slot=popover-popup]_[data-slot=calendar]]:p-2 data-instant:transition-none **:data-current:data-ending-style:opacity-0 **:data-current:data-starting-style:opacity-0 **:data-previous:data-ending-style:opacity-0 **:data-previous:data-starting-style:opacity-0 **:data-current:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-previous:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-current:opacity-100 **:data-previous:opacity-100 **:data-current:transition-opacity **:data-previous:transition-opacity",
        options.tooltipStyle === true
          ? "py-1 [--viewport-inline-padding:--spacing(2)]"
          : "not-data-transitioning:overflow-y-auto"
      )
    )
    .forward((viewport) =>
      portal.children(
        popover
          .positioner(
            styled(
              h.div,
              "popover-positioner",
              "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform] data-instant:transition-none",
              positionerEdge
            )
          )
          .children(
            popover
              .popup(
                styled(
                  options.element ?? h.div,
                  "popover-popup",
                  "relative flex h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 outline-none transition-[width,height,scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] has-data-[slot=calendar]:not-has-[>*_[data-slot=popover-popup]_[data-slot=calendar]]:rounded-xl has-data-[slot=calendar]:not-has-[>*_[data-slot=popover-popup]_[data-slot=calendar]]:before:rounded-[calc(var(--radius-xl)-1px)] data-starting-style:scale-98 data-starting-style:opacity-0 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
                  options.tooltipStyle === true &&
                    "w-fit text-balance rounded-md text-xs shadow-md/5 before:rounded-[calc(var(--radius-md)-1px)]",
                  // The positioner aligns it, inside the padding that is the gap to the trigger.
                  "relative!",
                  options.class
                )
              )
              .children(viewport)
          )
      )
    )
}

/** A button that closes the popover. Pass it to `Button` as `element` to give it a look. */
export const PopoverClose = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: ClassOption = {}) =>
  popover.close(styled(h.button, "popover-close", options.class))

/** The heading that names the popover, an `<h2>`. For another level, `element: h.h3`. */
export const PopoverTitle = <Msg, E extends Styleable<HeadingTag> = Html.H<Msg>["h2"]>(
  h: Html.H<Msg>,
  popover: PopoverParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  popover.title(
    styled(elementOr(options.element, h.h2), "popover-title", "font-semibold text-lg leading-none", options.class)
  )

export const PopoverDescription = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: ClassOption = {}) =>
  popover.description(styled(h.p, "popover-description", "text-muted-foreground text-sm", options.class))

export { PopoverPopup as PopoverContent }
