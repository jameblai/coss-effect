import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"
import { XIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"
import { Button } from "#ui/button"
import { ScrollArea } from "#ui/scroll-area"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Dialog } from "effect/ui/kit"

/** What a kit `Dialog`'s `view` closure receives. */
export type DialogParts = Component.Headless.Parts<typeof Dialog>

interface ClassOption {
  readonly class?: string | undefined
}

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6"

/** A heading builder of `h`: what the titles of a dialog, a sheet and a drawer take as `element`. */
export type DialogTitleElement<Msg> = ReturnType<Html.H<Msg>[HeadingTag]["attr"]>

/**
 * The layer above the page that holds the dialog. `DialogPopup` draws it.
 * `undefined` while the dialog is closed, unless the kit `Dialog`'s
 * `keepMounted` prop keeps it in the document.
 */
export const DialogPortal = <Msg>(h: Html.H<Msg>, dialog: DialogParts) => dialog.portal(h.div.class(popupInBody))

/**
 * The button that opens the dialog. To give it a look, pass it to `Button`:
 * `Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open")`.
 * To open the dialog from another part of the page, pass `Button` the kit's
 * own `DialogTrigger` instead, with the dialog's `id` as its `popupId`.
 *
 * In a container styled by its direct children, such as `Group` or
 * `DialogFooter`, call `Dialog` around the container and return it from the
 * `view`, with the trigger and the popup as its children.
 */
export const DialogTrigger = <Msg>(h: Html.H<Msg>, dialog: DialogParts) =>
  dialog.trigger(h.button.attr("data-slot", "dialog-trigger"))

/** A button that closes the dialog. Pass it to `Button` as `element` to give it a look. */
export const DialogClose = <Msg>(h: Html.H<Msg>, dialog: DialogParts) =>
  dialog.close(h.button.attr("data-slot", "dialog-close"))

/** The layer that dims and blurs the page. `DialogPopup` draws it. `undefined` in a nested dialog. */
export const DialogBackdrop = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.backdrop(
    h.div
      .class(cn(
        "fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-all duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
        options.class
      ))
      .attr("data-slot", "dialog-backdrop")
  )

/** The layer that places the popup on the screen. `DialogPopup` draws it. */
export const DialogViewport = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.viewport(
    h.div
      .class(cn("fixed inset-0 z-50 grid grid-rows-[1fr_auto_3fr] justify-items-center p-4", options.class))
      .attr("data-slot", "dialog-viewport")
  )

/** What `DialogPopup` takes. */
export interface DialogPopupOptions extends ClassOption {
  /**
   * The close button in the popup's corner. Shown unless `false`. For one of
   * another label or in another place, turn it off and draw your own:
   * `Button(h, { element: DialogClose(h, dialog), size: "icon", variant: "ghost" })`.
   */
  readonly showCloseButton?: boolean | undefined
  /** On a small screen, the popup sits at the bottom edge as a sheet. On unless `false`. */
  readonly bottomStickOnMobile?: boolean | undefined
}

/**
 * The dialog's box, with its backdrop, its viewport and a close button.
 * `undefined` while the dialog is closed, so chain with `?.`:
 * `DialogPopup(h, dialog)?.children(DialogHeader(h).children(...))`.
 * The kit `Dialog`'s `keepMounted` prop keeps it in the document, hidden.
 *
 * Another dialog drawn in this one, as a child of the popup or of the `view`,
 * is nested: it has no backdrop of its own, and this one steps back while it
 * is open. Draw dialogs nested more than three deep as children of the `view`, or
 * their sections are spaced by each other's.
 */
export const DialogPopup = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: DialogPopupOptions = {}) => {
  const portal = DialogPortal(h, dialog)
  if (portal === undefined) return undefined
  const bottomStickOnMobile = options.bottomStickOnMobile !== false
  return dialog
    .popup(
      h.div
        .class(cn(
          "relative row-start-2 flex max-h-full min-h-0 w-full min-w-0 max-w-lg origin-center flex-col rounded-2xl border bg-popover not-dark:bg-clip-padding text-popover-foreground opacity-[calc(1-var(--nested-dialogs))] shadow-lg/5 outline-none transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity sm:scale-[calc(1-0.1*var(--nested-dialogs))] motion-safe:sm:data-ending-style:scale-98 motion-safe:sm:data-starting-style:scale-98 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
          bottomStickOnMobile &&
            "max-sm:max-w-none max-sm:origin-bottom max-sm:rounded-none max-sm:border-x-0 max-sm:border-t max-sm:border-b-0 motion-safe:max-sm:data-ending-style:translate-y-4 motion-safe:max-sm:data-starting-style:translate-y-4 max-sm:before:hidden max-sm:before:rounded-none",
          options.class
        ))
        .attr("data-slot", "dialog-popup")
    )
    // The popup is what the caller chains children on: its layers go around it once it is built.
    .forward((popup) =>
      portal.children(
        DialogBackdrop(h, dialog),
        DialogViewport(h, dialog, {
          class: cn(bottomStickOnMobile && "max-sm:grid-rows-[1fr_auto] max-sm:p-0 max-sm:pt-12")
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

/** The title and description at the top. Pass `element` to draw it as another tag. */
export const DialogHeader = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element?: E | undefined } = {}
): ReturnType<E["attr"]> =>
  styled(
    (options.element ?? h.div) as E,
    "dialog-header",
    "flex flex-col gap-2 p-6 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pb-3 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-panel]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pb-3 in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pb-3 max-sm:pb-4",
    options.class
  )

/** What `DialogFooter` takes. */
export interface DialogFooterOptions extends ClassOption {
  /** `"bare"` drops the top border and the tinted background. */
  readonly variant?: "default" | "bare" | undefined
}

/** The row of actions at the bottom. Pass `element` to draw it as another tag. */
export const DialogFooter = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: DialogFooterOptions & { readonly element?: E | undefined } = {}
): ReturnType<E["attr"]> => {
  const variant = options.variant ?? "default"
  return styled(
    (options.element ?? h.div) as E,
    "dialog-footer",
    "flex flex-col-reverse gap-2 px-6 sm:flex-row sm:justify-end sm:rounded-b-[calc(var(--radius-2xl)-1px)]",
    variant === "default" && "border-t bg-muted/72 py-4",
    variant === "bare" &&
      "not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pt-3 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-panel]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pt-3 in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pt-3 pt-4 pb-6",
    options.class
  )
}

/** The heading that names the dialog. An `<h2>` unless `element` is another heading, such as `h.h3`. */
export const DialogTitle = <Msg>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: ClassOption & { readonly element?: DialogTitleElement<Msg> | undefined } = {}
) =>
  dialog.title(
    styled(options.element ?? h.h2, "dialog-title", "font-bold font-heading text-xl leading-none", options.class)
  )

/** The line under the title. Screen readers read it with the title as the dialog opens. */
export const DialogDescription = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.description(
    h.p.class(cn("text-muted-foreground text-sm", options.class)).attr("data-slot", "dialog-description")
  )

/**
 * The dialog's content between the header and the footer. It scrolls when
 * the dialog is taller than the screen, fading the edges it overflows unless
 * `scrollFade` is `false`. Pass `element` to give the content's box
 * attributes or another tag.
 *
 * One that overflows is a Tab stop, and the first of the popup takes the focus
 * as it opens: put `dialog.initialFocus` on a control to focus that instead.
 */
export const DialogPanel = <Msg, C extends View.Children<Msg> = [], E extends Styleable = Html.H<Msg>["div"]>(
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
    overscrollContain: true,
    scrollFade: options.scrollFade !== false,
    children: [
      styled(
        (options.element ?? h.div) as Html.H<Msg>["div"],
        "dialog-panel",
        "p-6 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]:has([data-slot=dialog-header]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pt-1 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-header]:not([data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pt-1 in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-header])]:pt-1 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]:has([data-slot=dialog-footer]:not(.border-t):not([data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pb-1 not-in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]]:in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-footer]:not(.border-t):not([data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]_*))]:pb-1 in-[[data-slot=dialog-popup]_[data-slot=dialog-popup]_[data-slot=dialog-popup]:has([data-slot=dialog-footer]:not(.border-t))]:pb-1",
        options.class
      ).children(options.children ?? [])
    ]
  })

/** Other names of `DialogBackdrop` and `DialogPopup`. */
export { DialogBackdrop as DialogOverlay, DialogPopup as DialogContent }
