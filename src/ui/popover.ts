import { Effect, Stream } from "effect"
import { type Component, Mount, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Popover } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { placeByTriggerEdge, popupInBodyStyle } from "#lib/popup"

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
 * A container that styles its direct children, such as a `Group`, a
 * `CardFooter` or an `InputGroupAddon`, has to hold the trigger itself, with no
 * `<div>` around the trigger and the popup. Call the kit's `Popover` around the
 * container and return the container from its view:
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

// The kit's viewport pins the popup to the edge of the positioner that faces the trigger, which lies over the
// gap above and to the left of the trigger, as the gap is padding on the positioner. The same margin on the
// popup keeps the gap open.
const HoldPopoverEdge = Mount.makeStream("HoldPopoverEdge", {}, (positioner: HTMLElement) =>
  Stream.callback<never>(() =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const follow = () => {
          placeByTriggerEdge(positioner)
          const popup = positioner.firstElementChild
          if (!(popup instanceof HTMLElement)) return
          popup.style.marginBottom = positioner.style.paddingBottom
          popup.style.marginRight = positioner.style.paddingRight
        }
        const observer = new MutationObserver(follow)
        observer.observe(positioner, { attributes: true, attributeFilter: ["style", "data-side"] })
        follow()
        return observer
      }),
      (observer) => Effect.sync(() => observer.disconnect())
    )
  ))

const namedBox = (attrs: Readonly<Record<string, string>>): Record<string, string> =>
  "data-current" in attrs ? { "data-current": "true" } : "data-previous" in attrs ? { "data-previous": "true" } : {}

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
  const portal = popover.portal(h.div)
  if (portal === undefined) return undefined
  const tooltipStyle = options.tooltipStyle === true
  const positioner = popover.positioner(
    h.div
      .class(
        "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform] data-instant:transition-none"
      )
      .attrs({ "data-slot": "popover-positioner", hidden: popover.mounted ? undefined : "" })
      // The measured size is the popup's: the gap, which is padding, comes on top of it.
      .style({ ...popupInBodyStyle, boxSizing: "content-box", pointerEvents: popover.open ? undefined : "none" })
      .onMount(HoldPopoverEdge())
  )
  const popup = popover.popup(
    styled(
      options.element ?? h.div,
      "popover-popup",
      cn(
        "relative flex h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 outline-none transition-[width,height,scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] has-data-[slot=calendar]:rounded-xl has-data-[slot=calendar]:before:rounded-[calc(var(--radius-xl)-1px)] data-starting-style:scale-98 data-starting-style:opacity-0 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        tooltipStyle &&
          "w-fit text-balance rounded-md text-xs shadow-md/5 before:rounded-[calc(var(--radius-md)-1px)]",
        options.class
      )
    )
  )
  return popover
    .viewport(
      h.div
        .class(cn(
          "relative size-full max-h-(--available-height) overflow-clip px-(--viewport-inline-padding) py-4 [--viewport-inline-padding:--spacing(4)] has-data-[slot=calendar]:p-2 data-instant:transition-none **:data-current:data-ending-style:opacity-0 **:data-current:data-starting-style:opacity-0 **:data-previous:data-ending-style:opacity-0 **:data-previous:data-starting-style:opacity-0 **:data-current:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-previous:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-current:opacity-100 **:data-previous:opacity-100 **:data-current:transition-opacity **:data-previous:transition-opacity",
          tooltipStyle
            ? "py-1 [--viewport-inline-padding:--spacing(2)]"
            : "not-data-transitioning:overflow-y-auto"
        ))
        .attr("data-slot", "popover-viewport")
    )
    .forward((viewport) => {
      const { children, ...rest } = View.build(viewport, [])
      // `data-current` and `data-previous` have a value in this design's HTML.
      const boxes = children.map((box) =>
        box._tag === "Element" ? { ...box, attrs: { ...box.attrs, ...namedBox(box.attrs) } } : box
      )
      return portal.children(positioner.children(popup.children({ ...rest, children: boxes })))
    })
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

/**
 * The line under the title. Screen readers read it with the title as the
 * popover opens. `element` is the caller's `h.p`, for attributes of its own.
 */
export const PopoverDescription = <Msg>(
  h: Html.H<Msg>,
  popover: PopoverParts,
  options: ClassOption & { readonly element?: ReturnType<Html.H<Msg>["p"]["attr"]> | undefined } = {}
) =>
  popover.description(
    styled(options.element ?? h.p, "popover-description", "text-muted-foreground text-sm", options.class)
  )

export { PopoverPopup as PopoverContent }
