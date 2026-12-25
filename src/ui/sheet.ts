import {
  type ClassOption,
  type ElementOf,
  type ElementOption,
  elementOr,
  type HeadingTag,
  type Styleable,
  styled
} from "#lib/element"
import { XIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { type DialogParts, DialogPortal } from "#ui/dialog"
import { ScrollArea } from "#ui/scroll-area"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

/** What a `Dialog`'s `view` closure receives: a sheet is a `Dialog` drawn at an edge of the screen. */
export type SheetParts = DialogParts

const viewports = {
  bottom: "grid grid-rows-[1fr_auto] pt-12",
  top: "grid grid-rows-[auto_1fr] pb-12",
  left: "flex justify-start",
  right: "flex justify-end"
} as const

/** The edge of the screen a sheet slides in from. */
export type SheetSide = keyof typeof viewports

/** `"inset"` keeps a gap around the sheet and rounds its corners from the `sm` breakpoint up. */
export type SheetVariant = "default" | "inset"

/**
 * The button that opens the sheet, without a look of its own:
 * `Button(h, { element: SheetTrigger(h, sheet), variant: "outline" }).children("Open")`.
 * When there are several, give each an `id` through `element`.
 *
 * In a container that styles its children, such as a `Group`, call `Dialog`
 * around the container and return the container from its `view`.
 */
export const SheetTrigger = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  sheet: SheetParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> => sheet.trigger(styled(elementOr(options.element, h.button), "sheet-trigger", options.class))

/** A button that closes the sheet. Pass it to `Button` as `element` to give it a look. */
export const SheetClose = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet.close(styled(h.button, "sheet-close", options.class))

/** The layer that dims the page. `undefined` in a nested sheet. */
export const SheetBackdrop = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet.backdrop(
    styled(
      h.div,
      "sheet-backdrop",
      "fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-all duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
      options.class
    )
  )

interface PlacementOptions extends ClassOption {
  readonly side?: SheetSide | undefined
  readonly variant?: SheetVariant | undefined
}

/** The layer that places the popup at its `side` of the screen. Without one it places nothing. */
export const SheetViewport = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: PlacementOptions = {}) =>
  sheet.viewport(
    styled(
      h.div,
      "sheet-viewport",
      "fixed inset-0 z-50 grid",
      options.side !== undefined && viewports[options.side],
      options.variant === "inset" && "sm:p-4",
      options.class
    )
  )

const edges = {
  bottom: "row-start-2 border-t data-ending-style:translate-y-8 data-starting-style:translate-y-8",
  top: "border-b data-ending-style:-translate-y-8 data-starting-style:-translate-y-8",
  left:
    "w-[calc(100%-(--spacing(12)))] max-w-md border-e data-ending-style:-translate-x-8 data-starting-style:-translate-x-8",
  right:
    "col-start-2 w-[calc(100%-(--spacing(12)))] max-w-md border-s data-ending-style:translate-x-8 data-starting-style:translate-x-8"
} as const

/**
 * The sheet's box, with its layers and a close button, on the right unless
 * `side` says otherwise. `undefined` while the sheet is closed:
 * `SheetPopup(h, sheet, { side: "left" })?.children(SheetHeader(h).children(...))`.
 *
 * Another sheet drawn inside it is nested. Draw sheets more than three deep as
 * children of the `view`.
 */
export const SheetPopup = <Msg>(
  h: Html.H<Msg>,
  sheet: SheetParts,
  options: PlacementOptions & {
    /** The close button in the corner. On unless `false`. */
    readonly showCloseButton?: boolean | undefined
  } = {}
) => {
  const portal = DialogPortal(h, sheet)
  if (portal === undefined) return undefined
  const side = options.side ?? "right"
  return sheet
    .popup(
      styled(
        h.div,
        "sheet-popup",
        "relative flex max-h-full min-h-0 w-full min-w-0 flex-col bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 transition-[opacity,translate] duration-200 ease-in-out will-change-transform before:pointer-events-none before:absolute before:inset-0 before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:opacity-0 data-starting-style:opacity-0 max-sm:before:hidden dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        edges[side],
        options.variant === "inset" &&
          "before:hidden sm:rounded-2xl sm:border sm:before:rounded-[calc(var(--radius-2xl)-1px)] sm:not-in-[[data-slot=sheet-popup]]:**:not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:data-[slot=sheet-footer]:rounded-b-[calc(var(--radius-2xl)-1px)] sm:in-[[data-slot=sheet-popup]]:not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:**:not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:data-[slot=sheet-footer]:rounded-b-[calc(var(--radius-2xl)-1px)] sm:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:**:data-[slot=sheet-footer]:rounded-b-[calc(var(--radius-2xl)-1px)]",
        options.class
      )
    )
    .forward((popup) =>
      portal.children(
        SheetBackdrop(h, sheet),
        SheetViewport(h, sheet, { side, variant: options.variant }).children(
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

/** The top of the popup, around its title and description. */
export const SheetHeader = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.div),
    "sheet-header",
    "flex flex-col gap-2 p-6 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]:has([data-slot=sheet-panel]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pb-3 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-panel]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pb-3 in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-panel])]:pb-3 max-sm:pb-4",
    options.class
  )

/** The row of actions at the bottom. `variant: "bare"` drops its border and tinted background. */
export const SheetFooter = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> & { readonly variant?: "default" | "bare" | undefined } = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.div),
    "sheet-footer",
    "flex flex-col-reverse gap-2 px-6 sm:flex-row sm:justify-end",
    options.variant === "bare"
      ? "not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]:has([data-slot=sheet-panel]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pt-3 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-panel]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pt-3 in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-panel])]:pt-3 pt-4 pb-6"
      : "border-t bg-muted/72 py-4",
    options.class
  )

/** The heading that names the sheet, an `<h2>`. For another level, `element: h.h3`. */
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

export const SheetDescription = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet.description(styled(h.p, "sheet-description", "text-muted-foreground text-sm", options.class))

/**
 * The content between the header and the footer, which scrolls when it is
 * taller than the room left: `SheetPanel(h, { children: [h.p("Terms")] })`.
 * While it overflows it takes the first focus of the sheet: put
 * `sheet.initialFocus` on the control that should have it.
 */
export const SheetPanel = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<ElementOf<Msg, Html.ContainerTag>> & {
    /** Tells two panels of one view apart. */
    readonly key?: string | undefined
    /** Fades the edges the content overflows. On unless `false`. */
    readonly scrollFade?: boolean | undefined
    readonly children?: C | undefined
  } = {}
) =>
  ScrollArea(h, {
    key: options.key,
    // The pointer over a sheet opened from the panel is over the panel too, as that sheet is drawn in it.
    class: "has-[[data-nested]:is([data-open],[data-ending-style])]:*:data-[slot=scroll-area-scrollbar]:opacity-0!",
    overscrollContain: true,
    scrollFade: options.scrollFade !== false,
    children: [
      styled(
        options.element ?? h.div,
        "sheet-panel",
        "p-6 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]:has([data-slot=sheet-header]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pt-1 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-header]:not([data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pt-1 in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-header])]:pt-1 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]:has([data-slot=sheet-footer]:not(.border-t):not([data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pb-1 not-in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]]:in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-footer]:not(.border-t):not([data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]_*))]:pb-1 in-[[data-slot=sheet-popup]_[data-slot=sheet-popup]_[data-slot=sheet-popup]:has([data-slot=sheet-footer]:not(.border-t))]:pb-1",
        options.class
      ).children(options.children ?? [])
    ]
  })

export { DialogPortal as SheetPortal, SheetBackdrop as SheetOverlay, SheetPopup as SheetContent }
