import type { Html } from "effect/ui/html"
import type { AlertDialogParts as KitAlertDialogParts } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { popupInBodyStyle } from "#lib/popup"
import {
  DialogCreateHandle,
  type DialogHandleOptions,
  type DialogTitleElement,
  type DialogTriggerParts,
  SkipScrollAreasOnOpen
} from "#ui/dialog"

/** What a kit `AlertDialog`'s `view` closure receives. */
export type AlertDialogParts = KitAlertDialogParts

interface ClassOption {
  readonly class?: string | undefined
}

/** `hidden` for a layer kept in the document (`keepMounted`) while nothing shows. */
const hiddenUnlessShown = (alertDialog: AlertDialogParts): "" | undefined => alertDialog.mounted ? undefined : ""

/**
 * Stands in for an alert dialog's parts in `AlertDialogTrigger`, for an alert
 * dialog drawn somewhere else in the page. Give the alert dialog the same `id`:
 * `AlertDialogTrigger(h, AlertDialogCreateHandle(h, { id: "delete", open: model.confirming, onPress: Message.RequestedDelete() }))`.
 */
export const AlertDialogCreateHandle = <Msg>(
  h: Html.H<Msg>,
  options: DialogHandleOptions<Msg>
): DialogTriggerParts<Msg> => DialogCreateHandle(h, options)

/**
 * The layer above the page that holds the alert dialog. `AlertDialogPopup`
 * draws it. `undefined` while the alert dialog is closed, unless the kit
 * `AlertDialog`'s `keepMounted` prop keeps it in the document. It holds the
 * one `onMount` an element takes: put a mount of your own on the viewport or
 * the popup.
 */
export const AlertDialogPortal = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts) =>
  alertDialog.portal(h.div.style(popupInBodyStyle).onMount(SkipScrollAreasOnOpen()))

/**
 * The button that opens the alert dialog. To give it a look, pass it to `Button`:
 * `Button(h, { element: AlertDialogTrigger(h, alertDialog), variant: "destructive-outline" }).children("Delete")`.
 *
 * In a container styled by its direct children, such as `Group`, don't
 * wrap the trigger and the popup in a `<div>`: call `AlertDialog` around the
 * container and return the container from its `view`,
 * `view: (alertDialog) => Group(h).children(AlertDialogTrigger(h, alertDialog).children("Delete"), AlertDialogPopup(h, alertDialog)?.children(...))`.
 */
export const AlertDialogTrigger = <Msg>(h: Html.H<Msg>, alertDialog: DialogTriggerParts<Msg>) =>
  alertDialog.trigger(h.button.attr("data-slot", "alert-dialog-trigger"))

/**
 * The layer that dims and blurs the page. A press on it doesn't close the
 * alert dialog. `AlertDialogPopup` draws it. `undefined` in an alert dialog
 * nested in a dialog.
 */
export const AlertDialogBackdrop = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts, options: ClassOption = {}) =>
  alertDialog.backdrop(
    h.div
      .class(cn(
        "fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-all duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute",
        options.class
      ))
      .attrs({ "data-slot": "alert-dialog-backdrop", hidden: hiddenUnlessShown(alertDialog) })
  )

/** The layer that places the popup on the screen. `AlertDialogPopup` draws it. */
export const AlertDialogViewport = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts, options: ClassOption = {}) =>
  alertDialog.viewport(
    h.div
      .class(cn("fixed inset-0 z-50 grid grid-rows-[1fr_auto_3fr] justify-items-center p-4", options.class))
      .attrs({ "data-slot": "alert-dialog-viewport", hidden: hiddenUnlessShown(alertDialog) })
  )

/** What `AlertDialogPopup` takes. */
export interface AlertDialogPopupOptions extends ClassOption {
  /** On a small screen, the popup sits at the bottom edge as a sheet. On unless `false`. */
  readonly bottomStickOnMobile?: boolean | undefined
}

/**
 * The alert dialog's box, with its backdrop and its viewport. `undefined`
 * while the alert dialog is closed, so chain with `?.`:
 * `AlertDialogPopup(h, alertDialog)?.children(AlertDialogHeader(h).children(...))`.
 * The kit `AlertDialog`'s `keepMounted` prop keeps it in the document, hidden.
 */
export const AlertDialogPopup = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: AlertDialogPopupOptions = {}
) => {
  const portal = AlertDialogPortal(h, alertDialog)
  if (portal === undefined) return undefined
  const bottomStickOnMobile = options.bottomStickOnMobile !== false
  return alertDialog
    .popup(
      h.div
        .class(cn(
          "relative row-start-2 flex max-h-full min-h-0 w-full min-w-0 max-w-lg origin-center flex-col rounded-2xl border bg-popover not-dark:bg-clip-padding text-popover-foreground opacity-[calc(1-var(--nested-dialogs))] shadow-lg/5 transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:opacity-0 data-starting-style:opacity-0 sm:scale-[calc(1-0.1*var(--nested-dialogs))] sm:data-ending-style:scale-98 sm:data-starting-style:scale-98 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
          bottomStickOnMobile &&
            "max-sm:max-w-none max-sm:origin-bottom max-sm:rounded-none max-sm:border-x-0 max-sm:border-t max-sm:border-b-0 max-sm:data-ending-style:translate-y-4 max-sm:data-starting-style:translate-y-4 max-sm:before:hidden max-sm:before:rounded-none",
          options.class
        ))
        .attrs({ "data-slot": "alert-dialog-popup", hidden: hiddenUnlessShown(alertDialog) })
    )
    // The popup is what the caller chains children on: its layers go around it once it is built.
    .forward((popup) =>
      portal.children(
        AlertDialogBackdrop(h, alertDialog),
        AlertDialogViewport(h, alertDialog, {
          class: cn(bottomStickOnMobile && "max-sm:grid-rows-[1fr_auto] max-sm:p-0 max-sm:pt-12")
        }).children(popup)
      )
    )
}

/** The title and description at the top. */
export const AlertDialogHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("flex flex-col gap-2 p-6 text-center max-sm:pb-4 sm:text-left", options.class))
    .attr("data-slot", "alert-dialog-header")

/** What `AlertDialogFooter` takes. */
export interface AlertDialogFooterOptions extends ClassOption {
  /** `"bare"` drops the top border and the tinted background. */
  readonly variant?: "default" | "bare" | undefined
}

/** The row of answers at the bottom. */
export const AlertDialogFooter = <Msg>(h: Html.H<Msg>, options: AlertDialogFooterOptions = {}) => {
  const variant = options.variant ?? "default"
  return h.div
    .class(cn(
      "flex flex-col-reverse gap-2 px-6 sm:flex-row sm:justify-end sm:rounded-b-[calc(var(--radius-2xl)-1px)]",
      variant === "default" && "border-t bg-muted/72 py-4",
      variant === "bare" && "pb-6",
      options.class
    ))
    .attr("data-slot", "alert-dialog-footer")
}

/** The heading that asks the question. An `<h2>` unless `element` is another heading, such as `h.h3`. */
export const AlertDialogTitle = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: ClassOption & { readonly element?: DialogTitleElement<Msg> | undefined } = {}
) =>
  alertDialog.title(
    styled(options.element ?? h.h2, "alert-dialog-title", "font-bold font-heading text-xl leading-none", options.class)
  )

/** What the answer leads to, under the title. Screen readers read it with the title as the alert dialog opens. */
export const AlertDialogDescription = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: ClassOption = {}
) =>
  alertDialog.description(
    h.p.class(cn("text-muted-foreground text-sm", options.class)).attr("data-slot", "alert-dialog-description")
  )

/** A button that closes the alert dialog. Pass it to `Button` as `element` to give it a look. */
export const AlertDialogClose = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts) =>
  alertDialog.close(h.button.attr("data-slot", "alert-dialog-close"))

/** Other names of `AlertDialogBackdrop` and `AlertDialogPopup`. */
export { AlertDialogBackdrop as AlertDialogOverlay, AlertDialogPopup as AlertDialogContent }
