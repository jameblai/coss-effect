import { type ClassOption, type ElementOption, elementOr, type HeadingTag, type Styleable, styled } from "#lib/element"
import { DialogPortal } from "#ui/dialog"
import type { Html } from "effect/ui/html"
import type { AlertDialogParts } from "effect/ui/kit"

/**
 * The button that opens the alert dialog, without a look of its own:
 * `Button(h, { element: AlertDialogTrigger(h, alertDialog), variant: "destructive-outline" }).children("Delete")`.
 * When there are several, give each an `id` through `element`.
 *
 * In a container that styles its children, such as a `Group`, call `AlertDialog`
 * around the container and return the container from its `view`.
 */
export const AlertDialogTrigger = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  alertDialog.trigger(styled(elementOr(options.element, h.button), "alert-dialog-trigger", options.class))

/** The layer that dims the page. A press on it doesn't close the alert dialog. `undefined` in a nested one. */
export const AlertDialogBackdrop = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts, options: ClassOption = {}) =>
  alertDialog.backdrop(
    styled(
      h.div,
      "alert-dialog-backdrop",
      "fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-all duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
      options.class
    )
  )

/** The layer that places the popup on the screen. */
export const AlertDialogViewport = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts, options: ClassOption = {}) =>
  alertDialog.viewport(
    styled(
      h.div,
      "alert-dialog-viewport",
      "fixed inset-0 z-50 grid grid-rows-[1fr_auto_3fr] justify-items-center p-4",
      options.class
    )
  )

/**
 * The alert dialog's box, with its layers. `undefined` while the alert dialog
 * is closed: `AlertDialogPopup(h, alertDialog)?.children(AlertDialogHeader(h).children(...))`.
 *
 * It has no close button: give it an answer that closes it, with
 * `AlertDialogClose`. The first control in it takes the focus as it opens,
 * unless another has `alertDialog.initialFocus`.
 */
export const AlertDialogPopup = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: ClassOption & {
    /** Draws the popup as a sheet at the bottom of a small screen. On unless `false`. */
    readonly bottomStickOnMobile?: boolean | undefined
  } = {}
) => {
  const portal = DialogPortal(h, alertDialog)
  if (portal === undefined) return undefined
  const bottomStickOnMobile = options.bottomStickOnMobile !== false
  return alertDialog
    .popup(
      styled(
        h.div,
        "alert-dialog-popup",
        "relative row-start-2 flex max-h-full min-h-0 w-full min-w-0 max-w-lg origin-center flex-col rounded-2xl border bg-popover not-dark:bg-clip-padding text-popover-foreground opacity-[calc(1-var(--nested-dialogs))] shadow-lg/5 transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:opacity-0 data-starting-style:opacity-0 sm:scale-[calc(1-0.1*var(--nested-dialogs))] sm:data-ending-style:scale-98 sm:data-starting-style:scale-98 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        bottomStickOnMobile &&
          "max-sm:max-w-none max-sm:origin-bottom max-sm:rounded-none max-sm:border-x-0 max-sm:border-t max-sm:border-b-0 max-sm:data-ending-style:translate-y-4 max-sm:data-starting-style:translate-y-4 max-sm:before:hidden max-sm:before:rounded-none",
        options.class
      )
    )
    .forward((popup) =>
      portal.children(
        AlertDialogBackdrop(h, alertDialog),
        AlertDialogViewport(h, alertDialog, {
          class: bottomStickOnMobile ? "max-sm:grid-rows-[1fr_auto] max-sm:p-0 max-sm:pt-12" : undefined
        }).children(popup)
      )
    )
}

/** The top of the popup, around its title and description. */
export const AlertDialogHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.div,
    "alert-dialog-header",
    "flex flex-col gap-2 p-6 text-center max-sm:pb-4 sm:text-left",
    options.class
  )

/** The row of answers at the bottom. `variant: "bare"` drops its border and tinted background. */
export const AlertDialogFooter = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly variant?: "default" | "bare" | undefined } = {}
) =>
  styled(
    h.div,
    "alert-dialog-footer",
    "flex flex-col-reverse gap-2 px-6 sm:flex-row sm:justify-end sm:rounded-b-[calc(var(--radius-2xl)-1px)]",
    options.variant === "bare" ? "pb-6" : "border-t bg-muted/72 py-4",
    options.class
  )

/** The heading that asks the question, an `<h2>`. For another level, `element: h.h3`. */
export const AlertDialogTitle = <Msg, E extends Styleable<HeadingTag> = Html.H<Msg>["h2"]>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  alertDialog.title(
    styled(
      elementOr(options.element, h.h2),
      "alert-dialog-title",
      "font-bold font-heading text-xl leading-none",
      options.class
    )
  )

export const AlertDialogDescription = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: ClassOption = {}
) =>
  alertDialog.description(
    styled(h.p, "alert-dialog-description", "text-muted-foreground text-sm", options.class)
  )

/** A button that closes the alert dialog. Pass it to `Button` as `element` to give it a look. */
export const AlertDialogClose = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts, options: ClassOption = {}) =>
  alertDialog.close(styled(h.button, "alert-dialog-close", options.class))

export {
  AlertDialogBackdrop as AlertDialogOverlay,
  AlertDialogPopup as AlertDialogContent,
  DialogPortal as AlertDialogPortal
}
