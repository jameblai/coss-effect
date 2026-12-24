import { Effect } from "effect"
import { Component, Mount, type View } from "effect/ui"
import type { Html } from "effect/ui/html"
import {
  type Dialog,
  DialogTrigger as KitDialogTrigger,
  type DialogTriggerElement,
  type DialogTriggerPress
} from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"
import { XIcon } from "#lib/icons"
import { popupInBodyStyle } from "#lib/popup"
import { Button } from "#ui/button"
import { ScrollArea } from "#ui/scroll-area"

/** What a kit `Dialog`'s `view` closure receives. */
export type DialogParts = Component.Headless.Parts<typeof Dialog>

interface ClassOption {
  readonly class?: string | undefined
}

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6"

/** A heading builder of `h`: what the titles of a dialog, a sheet and a drawer take as `element`. */
export type DialogTitleElement<Msg> = ReturnType<Html.H<Msg>[HeadingTag]["attr"]>

/** `hidden` for a layer kept in the document (`keepMounted`) while nothing shows. */
const hiddenUnlessShown = (dialog: DialogParts): "" | undefined => dialog.mounted ? undefined : ""

/**
 * Keeps the focus an opening popup takes off its scroll areas. One that
 * overflows is a Tab stop, so it would take the focus before the first
 * control: refusing it passes the focus on to the next Tab stop, or else to
 * the popup. Goes on the portal around the popup. It ends with the first
 * focus that stays, or once the user moves the focus: a popup kept in the
 * document knows what overflows when it opens again, and takes it as it is.
 */
export const SkipScrollAreasOnOpen = Mount.make("DialogPortal.skipScrollAreasOnOpen", {}, (node: HTMLElement) =>
  Effect.callback<Component.Noop>((_resume, signal) => {
    const settled = new AbortController()
    const options = { capture: true, signal: settled.signal }
    signal.addEventListener("abort", () => settled.abort())
    node.addEventListener("focus", (event) => {
      const target = event.target as HTMLElement
      if (target.matches("[data-slot=scroll-area-viewport]")) target.blur()
      else settled.abort()
    }, options)
    const settleOnceShown = () => {
      if (node.checkVisibility()) settled.abort()
    }
    node.ownerDocument.addEventListener("pointerdown", settleOnceShown, options)
    node.ownerDocument.addEventListener("keydown", (event) => {
      if (event.key === "Tab") settleOnceShown()
    }, options)
  }))

/** What `DialogTrigger` is drawn from: a dialog's parts, or a `DialogCreateHandle` for a dialog drawn elsewhere. */
export interface DialogTriggerParts<Msg> {
  readonly trigger: (element: DialogTriggerElement<Msg>) => DialogTriggerElement<Msg>
}

/** What `DialogCreateHandle` takes. */
export interface DialogHandleOptions<Msg> {
  /** The dialog's `id` prop. */
  readonly id: string
  /** Whether the dialog is open for this trigger. */
  readonly open: boolean
  /** What a press sends. Store the press's `method` as the dialog's `openMethod`, so an open by touch is treated as one. */
  readonly onPress: NoInfer<Msg> | ((press: DialogTriggerPress) => NoInfer<Msg>)
}

/**
 * Stands in for a dialog's parts in `DialogTrigger`, for a dialog drawn
 * somewhere else in the page, such as one nested in another. Give the dialog
 * the same `id`:
 * `DialogTrigger(h, DialogCreateHandle(h, { id: "edit", open: model.editing, onPress: Message.RequestedOpenEdit() }))`.
 */
export const DialogCreateHandle = <Msg>(
  h: Html.H<Msg>,
  options: DialogHandleOptions<Msg>
): DialogTriggerParts<Msg> => ({
  trigger: (element) =>
    KitDialogTrigger(h, {
      element,
      props: { open: options.open, popupId: options.id },
      onPress: options.onPress
    })
})

/**
 * The layer above the page that holds the dialog. `DialogPopup` draws it.
 * `undefined` while the dialog is closed, unless the kit `Dialog`'s
 * `keepMounted` prop keeps it in the document. It holds the one `onMount` an
 * element takes: put a mount of your own on the viewport or the popup.
 */
export const DialogPortal = <Msg>(h: Html.H<Msg>, dialog: DialogParts) =>
  dialog.portal(h.div.style(popupInBodyStyle).onMount(SkipScrollAreasOnOpen()))

/**
 * The button that opens the dialog. To give it a look, pass it to `Button`:
 * `Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open")`.
 *
 * In a container styled by its direct children, such as `Group`, don't
 * wrap the trigger and the popup in a `<div>`: call `Dialog` around the
 * container and return the container from its `view`,
 * `view: (dialog) => Group(h).children(DialogTrigger(h, dialog).children("Open"), DialogPopup(h, dialog)?.children(...))`.
 */
export const DialogTrigger = <Msg>(h: Html.H<Msg>, dialog: DialogTriggerParts<Msg>) =>
  dialog.trigger(h.button.attr("data-slot", "dialog-trigger"))

/** A button that closes the dialog. Pass it to `Button` as `element` to give it a look. */
export const DialogClose = <Msg>(h: Html.H<Msg>, dialog: DialogParts) =>
  dialog.close(h.button.attr("data-slot", "dialog-close"))

/** The layer that dims and blurs the page. `DialogPopup` draws it. `undefined` in a nested dialog. */
export const DialogBackdrop = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.backdrop(
    h.div
      .class(cn(
        "fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-all duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute",
        options.class
      ))
      .attrs({ "data-slot": "dialog-backdrop", hidden: hiddenUnlessShown(dialog) })
  )

/** The layer that places the popup on the screen. `DialogPopup` draws it. */
export const DialogViewport = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.viewport(
    h.div
      .class(cn("fixed inset-0 z-50 grid grid-rows-[1fr_auto_3fr] justify-items-center p-4", options.class))
      .attrs({ "data-slot": "dialog-viewport", hidden: hiddenUnlessShown(dialog) })
  )

/** What `DialogPopup` takes for its close button, as `closeProps`. */
export interface DialogCloseProps<Msg> {
  /** The button's label. `"Close"` unless set. */
  readonly "aria-label"?: string | undefined
  /** Replaces the classes that place the button in the corner. */
  readonly class?: string | undefined
  /** The caller's `h.button`, to give the button attributes of its own, such as an `id`. */
  readonly element?: DialogTriggerElement<Msg> | undefined
}

/** What `DialogPopup` takes. */
export interface DialogPopupOptions<Msg = never> extends ClassOption {
  /** The close button in the popup's corner. Shown unless `false`. */
  readonly showCloseButton?: boolean | undefined
  /** Renames, moves or marks the corner's close button. */
  readonly closeProps?: DialogCloseProps<Msg> | undefined
  /** On a small screen, the popup sits at the bottom edge as a sheet. On unless `false`. */
  readonly bottomStickOnMobile?: boolean | undefined
}

/**
 * The dialog's box, with its backdrop, its viewport and a close button.
 * `undefined` while the dialog is closed, so chain with `?.`:
 * `DialogPopup(h, dialog)?.children(DialogHeader(h).children(...))`.
 * The kit `Dialog`'s `keepMounted` prop keeps it in the document, hidden.
 *
 * Draw a nested dialog after this popup in the same `view`, not inside it,
 * and open it from the popup with a `DialogCreateHandle`: the sections of a
 * popup are spaced by which others it holds, and those of a dialog drawn
 * inside it count too.
 */
export const DialogPopup = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: DialogPopupOptions<Msg> = {}) => {
  const portal = DialogPortal(h, dialog)
  if (portal === undefined) return undefined
  const { closeProps } = options
  const close = closeProps?.element ?? h.button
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
        .attrs({ "data-slot": "dialog-popup", hidden: hiddenUnlessShown(dialog) })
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
                element: dialog.close(close.attrs({
                  "aria-label": closeProps?.["aria-label"] ?? close.elementAttrs["aria-label"] ?? "Close",
                  class: closeProps?.class ?? close.elementAttrs["class"] ?? "absolute end-2 top-2",
                  "data-disabled": close.elementAttrs["disabled"] === undefined ? undefined : ""
                })),
                size: "icon",
                variant: "ghost"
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
    "flex flex-col gap-2 p-6 in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pb-3 max-sm:pb-4",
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
    variant === "bare" && "in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pt-3 pt-4 pb-6",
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
        "p-6 in-[[data-slot=dialog-popup]:has([data-slot=dialog-header])]:pt-1 in-[[data-slot=dialog-popup]:has([data-slot=dialog-footer]:not(.border-t))]:pb-1",
        options.class
      ).children(options.children ?? [])
    ]
  })

/** Other names of `DialogBackdrop` and `DialogPopup`. */
export { DialogBackdrop as DialogOverlay, DialogPopup as DialogContent }
