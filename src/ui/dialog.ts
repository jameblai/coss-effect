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
import { popupInBody } from "#lib/popup"
import { Button } from "#ui/button"
import { ScrollArea } from "#ui/scroll-area"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Dialog } from "effect/ui/kit"

/** What a `Dialog`'s `view` closure receives. */
export type DialogParts = Component.Headless.Parts<typeof Dialog>

/** The layer that holds the open dialog. Only for a dialog with other layers than the ones `DialogPopup` draws. */
export const DialogPortal = <Msg>(h: Html.H<Msg>, dialog: DialogParts) => dialog.portal(h.div.class(popupInBody))

/**
 * The button that opens the dialog, without a look of its own:
 * `Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open")`.
 * When there are several, give each an `id` through `element`.
 *
 * In a container that styles its children, such as a `Group`, call `Dialog`
 * around the container and return the container from its `view`.
 */
export const DialogTrigger = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  dialog.trigger(styled(elementOr(options.element, h.button), "dialog-trigger", options.class))

/** A button that closes the dialog. Pass it to `Button` as `element` to give it a look. */
export const DialogClose = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.close(styled(h.button, "dialog-close", options.class))

/** The layer that dims the page. `undefined` in a nested dialog. */
export const DialogBackdrop = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.backdrop(
    styled(
      h.div,
      "dialog-backdrop",
      "fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-all duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
      options.class
    )
  )

/** The layer that places the popup on the screen. */
export const DialogViewport = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.viewport(
    styled(
      h.div,
      "dialog-viewport",
      "fixed inset-0 z-50 grid grid-rows-[1fr_auto_3fr] justify-items-center p-4",
      options.class
    )
  )

/**
 * The dialog's box, with its layers and a close button. `undefined` while the
 * dialog is closed: `DialogPopup(h, dialog)?.children(DialogHeader(h).children(...))`.
 *
 * Another dialog drawn inside it is nested: this one steps back while that one
 * is open. Draw dialogs more than three deep as children of the `view`.
 */
export const DialogPopup = <Msg>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: ClassOption & {
    /** The close button in the corner. On unless `false`. */
    readonly showCloseButton?: boolean | undefined
    /** Draws the popup as a sheet at the bottom of a small screen. On unless `false`. */
    readonly bottomStickOnMobile?: boolean | undefined
  } = {}
) => {
  const portal = DialogPortal(h, dialog)
  if (portal === undefined) return undefined
  const bottomStickOnMobile = options.bottomStickOnMobile !== false
  return dialog
    .popup(
      styled(
        h.div,
        "dialog-popup",
        "relative row-start-2 flex max-h-full min-h-0 w-full min-w-0 max-w-lg origin-center flex-col rounded-2xl border bg-popover not-dark:bg-clip-padding text-popover-foreground opacity-[calc(1-var(--nested-dialogs))] shadow-lg/5 outline-none transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity sm:scale-[calc(1-0.1*var(--nested-dialogs))] motion-safe:sm:data-ending-style:scale-98 motion-safe:sm:data-starting-style:scale-98 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        bottomStickOnMobile &&
          "max-sm:max-w-none max-sm:origin-bottom max-sm:rounded-none max-sm:border-x-0 max-sm:border-t max-sm:border-b-0 motion-safe:max-sm:data-ending-style:translate-y-4 motion-safe:max-sm:data-starting-style:translate-y-4 max-sm:before:hidden max-sm:before:rounded-none",
        options.class
      )
    )
    .forward((popup) =>
      portal.children(
        DialogBackdrop(h, dialog),
        DialogViewport(h, dialog, {
          class: bottomStickOnMobile ? "max-sm:grid-rows-[1fr_auto] max-sm:p-0 max-sm:pt-12" : undefined
        }).children(
          popup.children(
            options.showCloseButton !== false &&
              Button(h, {
                element: dialog.close(h.button.attr("aria-label", "Close")),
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
export const DialogHeader = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.div),
    "dialog-header",
    "flex flex-col gap-2 p-6 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pb-3 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-panel]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pb-3 in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pb-3 max-sm:pb-4",
    options.class
  )

/** The row of actions at the bottom. `variant: "bare"` drops its border and tinted background. */
export const DialogFooter = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> & { readonly variant?: "default" | "bare" | undefined } = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.div),
    "dialog-footer",
    "flex flex-col-reverse gap-2 px-6 sm:flex-row sm:justify-end sm:rounded-b-[calc(var(--radius-2xl)-1px)]",
    options.variant === "bare"
      ? "not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pt-3 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-panel]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pt-3 in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pt-3 pt-4 pb-6"
      : "border-t bg-muted/72 py-4",
    options.class
  )

/** The heading that names the dialog, an `<h2>`. For another level, `element: h.h3`. */
export const DialogTitle = <Msg, E extends Styleable<HeadingTag> = Html.H<Msg>["h2"]>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  dialog.title(
    styled(
      elementOr(options.element, h.h2),
      "dialog-title",
      "font-bold font-heading text-xl leading-none",
      options.class
    )
  )

export const DialogDescription = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.description(styled(h.p, "dialog-description", "text-muted-foreground text-sm", options.class))

/**
 * The content between the header and the footer, which scrolls when the dialog
 * is taller than the screen: `DialogPanel(h, { children: [h.p("Terms")] })`.
 * While it overflows it takes the first focus of the dialog: put
 * `dialog.initialFocus` on the control that should have it.
 */
export const DialogPanel = <Msg, C extends View.Children<Msg> = []>(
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
    // The pointer over a dialog opened from the panel is over the panel too, as that dialog is drawn in it.
    class: "has-[[data-nested]:is([data-open],[data-ending-style])]:*:data-[slot=scroll-area-scrollbar]:opacity-0!",
    overscrollContain: true,
    scrollFade: options.scrollFade !== false,
    children: [
      styled(
        options.element ?? h.div,
        "dialog-panel",
        "p-6 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]:has([data-slot=dialog-header]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pt-1 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-header]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pt-1 in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-header])]:pt-1 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]:has([data-slot=dialog-footer]:not(.border-t):not([data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pb-1 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-footer]:not(.border-t):not([data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pb-1 in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-footer]:not(.border-t))]:pb-1",
        options.class
      ).children(options.children ?? [])
    ]
  })

export { DialogBackdrop as DialogOverlay, DialogPopup as DialogContent }
