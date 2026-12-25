import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Popover } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { popupInBody } from "#lib/popup"

/** What a kit `Popover`'s `view` closure receives. */
export type PopoverParts = Component.Headless.Parts<typeof Popover>

interface ClassOption {
  readonly class?: string | undefined
}

/** The options of `PopoverTrigger`. */
export interface PopoverTriggerOptions<Msg> extends ClassOption {
  /** The caller's `h.button`, with an `id` when the popover has several triggers. `h.button` when left out. */
  readonly element?: ReturnType<Html.H<Msg>["button"]["attr"]> | undefined
  /** Opens the popover once the mouse has rested on the trigger for `delay` milliseconds. */
  readonly openOnHover?: boolean | undefined
  /** Milliseconds the mouse rests on the trigger before a hover opens the popover, 300 by default. */
  readonly delay?: number | undefined
  /** Milliseconds after the pointer leaves before a popover opened by hover closes, 0 by default. */
  readonly closeDelay?: number | undefined
  /** Takes no press and no hover. Inside `Button`, pass `disabled` to `Button` too, which writes its own. */
  readonly disabled?: boolean | undefined
}

/**
 * The button that opens the popover. To give it a look, pass it to `Button`:
 * `Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open")`.
 *
 * In a container that styles its direct children, such as a `CardFooter`, call
 * the kit's `Popover` around the container and return the container from its
 * view, instead of a `<div>` around the trigger and the popup:
 * `Popover(h, { props, onEmit, view: (popover) => CardFooter(h).children(PopoverTrigger(h, popover).children("Open"), PopoverPopup(h, popover)?.children("Content")) })`.
 */
export const PopoverTrigger = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: PopoverTriggerOptions<Msg> = {}) =>
  popover.trigger({
    element: styled(options.element ?? h.button, "popover-trigger", options.class),
    openOnHover: options.openOnHover,
    delay: options.delay,
    closeDelay: options.closeDelay,
    disabled: options.disabled
  })

/** The options of `PopoverPopup`. */
export interface PopoverPopupOptions<Msg> extends ClassOption {
  /**
   * The caller's `h.div` for the popup itself, to give it attributes such as an
   * `aria-label`: what `.children(...)` reaches is the content inside it.
   */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
  /** The small, tight look of a tooltip, for a popover that only explains something. */
  readonly tooltipStyle?: boolean | undefined
}

/**
 * The placement of this design, for the popover's `props`:
 * `Popover(h, { props: { open, ...popoverDefaults }, ... })`.
 */
export const popoverDefaults = { sideOffset: 4 } as const

// The kit sizes the positioner to the popup and adds the gap to the trigger as padding. Above and to the left of
// the trigger, the popup is held at the far end of the positioner, which slides only along the trigger's side, so
// the edge that faces the trigger stays put while the popup resizes. The last class keeps `data-instant` over the
// ones that name a side.
const positionerEdge =
  "box-content data-[side=inline-start]:grid data-[side=left]:grid data-[side=top]:grid data-[side=top]:content-end data-[side=inline-start]:justify-end data-[side=left]:justify-end data-[side=inline-end]:transition-[top] data-[side=inline-start]:transition-[top] data-[side=left]:transition-[top] data-[side=top]:transition-[left] data-instant:transition-none!"

/**
 * The popover's box, with the layers that place it. Chain its content:
 * `PopoverPopup(h, popover)?.children(PopoverTitle(h, popover).children("Title"))`.
 * `undefined` while the popover is closed, unless its `keepMounted` prop is set.
 *
 * Where it shows is the popover's own props: `side` (`"bottom"`), `align`
 * (`"center"`), `anchor` (the id of an element to place it against, the
 * trigger when left out), `alignOffset` and `sideOffset`, which is `4` in this
 * design: spread `popoverDefaults` into them. One popover serves several
 * triggers through their ids: store the `triggerId` of `RequestedOpen`, pass it
 * back as a prop, and choose the content by `popover.triggerId`. The box then
 * resizes and the content cross-fades as it moves between them. A trigger in
 * another part of the page is the kit's own `PopoverTrigger`.
 */
export const PopoverPopup = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: PopoverPopupOptions<Msg> = {}) => {
  const portal = popover.portal(h.div.class(popupInBody))
  if (portal === undefined) return undefined
  const tooltipStyle = options.tooltipStyle === true
  const positioner = popover.positioner(
    h.div
      .class(cn(
        "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform] data-instant:transition-none",
        positionerEdge
      ))
      .attr("data-slot", "popover-positioner")
  )
  const popup = popover.popup(
    styled(
      options.element ?? h.div,
      "popover-popup",
      "relative flex h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 outline-none transition-[width,height,scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] has-data-[slot=calendar]:not-has-[>*_[data-slot=popover-popup]_[data-slot=calendar]]:rounded-xl has-data-[slot=calendar]:not-has-[>*_[data-slot=popover-popup]_[data-slot=calendar]]:before:rounded-[calc(var(--radius-xl)-1px)] data-starting-style:scale-98 data-starting-style:opacity-0 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
      tooltipStyle &&
        "w-fit text-balance rounded-md text-xs shadow-md/5 before:rounded-[calc(var(--radius-md)-1px)]",
      // The positioner aligns it, inside the padding that is the gap to the trigger.
      "relative!",
      options.class
    )
  )
  return popover
    .viewport(
      h.div
        .class(cn(
          "relative size-full max-h-(--available-height) overflow-clip px-(--viewport-inline-padding) py-4 [--viewport-inline-padding:--spacing(4)] has-data-[slot=calendar]:not-has-[>*_[data-slot=popover-popup]_[data-slot=calendar]]:p-2 data-instant:transition-none **:data-current:data-ending-style:opacity-0 **:data-current:data-starting-style:opacity-0 **:data-previous:data-ending-style:opacity-0 **:data-previous:data-starting-style:opacity-0 **:data-current:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-previous:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-current:opacity-100 **:data-previous:opacity-100 **:data-current:transition-opacity **:data-previous:transition-opacity",
          tooltipStyle
            ? "py-1 [--viewport-inline-padding:--spacing(2)]"
            : "not-data-transitioning:overflow-y-auto"
        ))
        .attr("data-slot", "popover-viewport")
    )
    .forward((viewport) => portal.children(positioner.children(popup.children(viewport))))
}

/** A button that closes the popover. Pass it to `Button` as `element` to give it a look. */
export const PopoverClose = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: ClassOption = {}) =>
  popover.close(styled(h.button, "popover-close", options.class))

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6"

type PopoverTitleElement<Msg> = ReturnType<Html.H<Msg>[HeadingTag]["attr"]>

/** The heading that names the popover. An `<h2>` unless `element` is another heading, such as `h.h3`. */
export const PopoverTitle = <Msg>(
  h: Html.H<Msg>,
  popover: PopoverParts,
  options: ClassOption & { readonly element?: PopoverTitleElement<Msg> | undefined } = {}
) =>
  popover.title(
    styled(options.element ?? h.h2, "popover-title", "font-semibold text-lg leading-none", options.class)
  )

/** The line under the title. Screen readers read it with the title as the popover opens. */
export const PopoverDescription = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: ClassOption = {}) =>
  popover.description(styled(h.p, "popover-description", "text-muted-foreground text-sm", options.class))

/** Another name for `PopoverPopup`. */
export { PopoverPopup as PopoverContent }
