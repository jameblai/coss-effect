import { cn } from "#lib/cn"
import { type ElementOption, elementOr, type HeadingTag, type Styleable, styled } from "#lib/element"
import { XIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"
import { Button } from "#ui/button"
import { ScrollArea } from "#ui/scroll-area"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Dialog } from "effect/ui/kit"

/** What a kit `Dialog`'s `view` closure receives: a sheet is a `Dialog` drawn at an edge of the screen. */
export type SheetParts = Component.Headless.Parts<typeof Dialog>

/** The edge of the screen a sheet slides in from. */
export type SheetSide = "right" | "left" | "top" | "bottom"

/** `"inset"` keeps a gap around the sheet and rounds its corners from the `sm` breakpoint up. */
export type SheetVariant = "default" | "inset"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The layer above the page that holds the sheet. `SheetPopup` draws it.
 * `undefined` while the sheet is closed, unless the kit `Dialog`'s
 * `keepMounted` prop keeps it in the document.
 */
export const SheetPortal = <Msg>(h: Html.H<Msg>, sheet: SheetParts) => sheet.portal(h.div.class(popupInBody))

/**
 * The button that opens the sheet. To give it a look, pass it to `Button`:
 * `Button(h, { element: SheetTrigger(h, sheet), variant: "outline" }).children("Open")`.
 * To open the sheet from another part of the page, pass `Button` the kit's own
 * `DialogTrigger` instead, with the sheet's `id` as its `popupId`.
 */
export const SheetTrigger = <Msg>(h: Html.H<Msg>, sheet: SheetParts) =>
  sheet.trigger(h.button.attr("data-slot", "sheet-trigger"))

/** A button that closes the sheet. Pass it to `Button` as `element` to give it a look. */
export const SheetClose = <Msg>(h: Html.H<Msg>, sheet: SheetParts) =>
  sheet.close(h.button.attr("data-slot", "sheet-close"))

/** The layer that dims and blurs the page. `SheetPopup` draws it. `undefined` in a nested sheet. */
export const SheetBackdrop = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet.backdrop(
    h.div
      .class(cn(
        "fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-all duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
        options.class
      ))
      .attr("data-slot", "sheet-backdrop")
  )

/** What `SheetViewport` takes. */
export interface SheetViewportOptions extends ClassOption {
  readonly side?: SheetSide | undefined
  readonly variant?: SheetVariant | undefined
}

/** The layer that places the popup at its edge of the screen. `SheetPopup` draws it. */
export const SheetViewport = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: SheetViewportOptions = {}) => {
  const { side } = options
  return sheet.viewport(
    h.div
      .class(cn(
        "fixed inset-0 z-50 grid",
        side === "bottom" && "grid grid-rows-[1fr_auto] pt-12",
        side === "top" && "grid grid-rows-[auto_1fr] pb-12",
        side === "left" && "flex justify-start",
        side === "right" && "flex justify-end",
        options.variant === "inset" && "sm:p-4",
        options.class
      ))
      .attr("data-slot", "sheet-viewport")
  )
}

/** What `SheetPopup` takes. */
export interface SheetPopupOptions extends ClassOption {
  /** The edge of the screen the sheet slides in from. `"right"` unless set. */
  readonly side?: SheetSide | undefined
  readonly variant?: SheetVariant | undefined
  /**
   * The close button in the sheet's corner. Shown unless `false`. For one of
   * another label or in another place, turn it off and draw your own:
   * `Button(h, { element: SheetClose(h, sheet), size: "icon", variant: "ghost" })`.
   */
  readonly showCloseButton?: boolean | undefined
}

/**
 * The sheet's box, with its backdrop, its viewport and a close button.
 * `undefined` while the sheet is closed, so chain with `?.`:
 * `SheetPopup(h, sheet, { side: "left" })?.children(SheetHeader(h).children(...))`.
 * The kit `Dialog`'s `keepMounted` prop keeps it in the document, hidden.
 *
 * Another sheet drawn in this one, as a child of the popup or of the `view`,
 * is nested: it has no backdrop of its own. Draw sheets nested more than
 * three deep as children of the `view`, or their sections are spaced by each
 * other's.
 */
export const SheetPopup = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: SheetPopupOptions = {}) => {
  const portal = SheetPortal(h, sheet)
  if (portal === undefined) return undefined
  const side = options.side ?? "right"
  const { variant } = options
  return sheet
    .popup(
      h.div
        .class(cn(
          "relative flex max-h-full min-h-0 w-full min-w-0 flex-col bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 transition-[opacity,translate] duration-200 ease-in-out will-change-transform before:pointer-events-none before:absolute before:inset-0 before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:opacity-0 data-starting-style:opacity-0 max-sm:before:hidden dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
          side === "bottom" &&
            "row-start-2 border-t data-ending-style:translate-y-8 data-starting-style:translate-y-8",
          side === "top" &&
            "border-b data-ending-style:-translate-y-8 data-starting-style:-translate-y-8",
          side === "left" &&
            "w-[calc(100%-(--spacing(12)))] max-w-md border-e data-ending-style:-translate-x-8 data-starting-style:-translate-x-8",
          side === "right" &&
            "col-start-2 w-[calc(100%-(--spacing(12)))] max-w-md border-s data-ending-style:translate-x-8 data-starting-style:translate-x-8",
          variant === "inset" &&
            "before:hidden sm:rounded-2xl sm:border sm:before:rounded-[calc(var(--radius-2xl)-1px)] sm:not-in-[[data-slot=sheet-popup]]:**:not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:data-[slot=sheet-footer]:rounded-b-[calc(var(--radius-2xl)-1px)] sm:in-[[data-slot=sheet-popup]]:not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:**:not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:data-[slot=sheet-footer]:rounded-b-[calc(var(--radius-2xl)-1px)] sm:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:**:data-[slot=sheet-footer]:rounded-b-[calc(var(--radius-2xl)-1px)]",
          options.class
        ))
        .attr("data-slot", "sheet-popup")
    )
    // The popup is what the caller chains children on: its layers go around it once it is built.
    .forward((popup) =>
      portal.children(
        SheetBackdrop(h, sheet),
        SheetViewport(h, sheet, { side, variant }).children(
          popup.children(
            options.showCloseButton !== false &&
              Button(h, {
                element: sheet.close(h.button.attr("aria-label", "Close")),
                size: "icon",
                variant: "ghost",
                class: "absolute end-2 top-2"
              }).children(XIcon(h))
          )
        )
      )
    )
}

/** The title and description at the top. Pass `element` to draw it as another tag. */
export const SheetHeader = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element?: E | undefined } = {}
): ReturnType<E["attr"]> =>
  styled(
    (options.element ?? h.div) as E,
    "sheet-header",
    "flex flex-col gap-2 p-6 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]:has([data-slot=sheet-panel]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pb-3 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-panel]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pb-3 in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-panel])]:pb-3 max-sm:pb-4",
    options.class
  )

/** What `SheetFooter` takes. */
export interface SheetFooterOptions extends ClassOption {
  /** `"bare"` drops the top border and the tinted background. */
  readonly variant?: "default" | "bare" | undefined
}

/** The row of actions at the bottom. Pass `element` to draw it as another tag. */
export const SheetFooter = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: SheetFooterOptions & { readonly element?: E | undefined } = {}
): ReturnType<E["attr"]> => {
  const variant = options.variant ?? "default"
  return styled(
    (options.element ?? h.div) as E,
    "sheet-footer",
    "flex flex-col-reverse gap-2 px-6 sm:flex-row sm:justify-end",
    variant === "default" && "border-t bg-muted/72 py-4",
    variant === "bare" &&
      "not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]:has([data-slot=sheet-panel]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pt-3 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-panel]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pt-3 in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-panel])]:pt-3 pt-4 pb-6",
    options.class
  )
}

/** The heading that names the sheet. An `<h2>` unless `element` is another heading, such as `h.h3`. */
export const SheetTitle = <Msg, E extends Styleable<HeadingTag> = Html.H<Msg>["h2"]>(
  h: Html.H<Msg>,
  sheet: SheetParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  sheet.title(
    styled(
      elementOr(options.element, h.h2),
      "sheet-title",
      "font-bold font-heading text-xl leading-none",
      options.class
    )
  )

/** The line under the title. Screen readers read it with the title as the sheet opens. */
export const SheetDescription = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet.description(
    h.p.class(cn("text-muted-foreground text-sm", options.class)).attr("data-slot", "sheet-description")
  )

/**
 * The sheet's content between the header and the footer. It scrolls when it
 * is taller than the room left, fading the edges it overflows unless
 * `scrollFade` is `false`. Pass `element` to give the content's box
 * attributes or another tag.
 *
 * One that overflows is a Tab stop, and the first of the popup takes the focus
 * as it opens: put `sheet.initialFocus` on a control to focus that instead.
 */
export const SheetPanel = <Msg, C extends View.Children<Msg> = [], E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ClassOption & {
    /** Tells two panels drawn by one view apart. */
    readonly key?: string | undefined
    readonly scrollFade?: boolean | undefined
    readonly element?: E | undefined
    readonly children?: C | undefined
  } = {}
) =>
  ScrollArea(h, {
    key: options.key,
    // A sheet opened from the panel is drawn in it: the pointer over that one is over the panel too.
    class: "has-[[data-nested]:is([data-open],[data-ending-style])]:*:data-[slot=scroll-area-scrollbar]:opacity-0!",
    overscrollContain: true,
    scrollFade: options.scrollFade !== false,
    children: [
      styled(
        (options.element ?? h.div) as Html.H<Msg>["div"],
        "sheet-panel",
        "p-6 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]:has([data-slot=sheet-header]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pt-1 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-header]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pt-1 in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-header])]:pt-1 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]:has([data-slot=sheet-footer]:not(.border-t):not([data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pb-1 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-footer]:not(.border-t):not([data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pb-1 in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-footer]:not(.border-t))]:pb-1",
        options.class
      ).children(options.children ?? [])
    ]
  })

/** Other names of `SheetBackdrop` and `SheetPopup`. */
export { SheetBackdrop as SheetOverlay, SheetPopup as SheetContent }
