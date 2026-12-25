import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Dialog } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { SearchIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"
import {
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  type AutocompleteInputOptions,
  AutocompleteItem,
  AutocompleteList,
  type AutocompleteListOptions,
  type AutocompleteParts,
  AutocompleteSeparator
} from "#ui/autocomplete"

/** What a kit `Dialog`'s `view` closure receives. */
export type CommandDialogParts = Component.Headless.Parts<typeof Dialog>

/** What a kit `Autocomplete`'s `view` closure receives, for one given `commandDefaults`. */
export type CommandParts = AutocompleteParts

/**
 * The kit props that make an `Autocomplete` a command palette, to spread
 * into its `props`: `Autocomplete(h, { props: { ...commandDefaults, value, items }, ... })`.
 * The list is always shown, with a command always highlighted. Picking one,
 * with a click or Enter, sends `Updated` with the reason `"item-press"` and
 * the command's label: run the command there, and close the dialog.
 *
 * `open` stays `false`: it is for a popup, which a palette has none of, and
 * leaves Escape to the dialog around the palette.
 *
 * In the view, map over `command.items` or `command.groups`: they hold the
 * commands that match the text. The kit's `makeAutocompleteFilter` matches for
 * a filter of your own.
 */
export const commandDefaults = { autoHighlight: "always", inline: true, keepHighlight: true, open: false } as const

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The layer above the page that holds the palette. `CommandDialogPopup` draws
 * it. `undefined` while the dialog is closed, unless the kit `Dialog`'s
 * `keepMounted` prop keeps it in the document.
 */
export const CommandDialogPortal = <Msg>(h: Html.H<Msg>, dialog: CommandDialogParts) =>
  dialog.portal(h.div.class(popupInBody))

/**
 * The button that opens the palette. To give it a look, pass it to `Button`:
 * `Button(h, { element: CommandDialogTrigger(h, dialog), variant: "outline" }).children("Search")`.
 * To open the palette from another part of the page, pass `Button` the kit's
 * own `DialogTrigger` instead, with the dialog's `id` as its `popupId`.
 *
 * In a container styled by its direct children, such as `CardFooter`, call
 * `Dialog` around the container and return it from the `view`, with the
 * trigger and the popup as its children.
 */
export const CommandDialogTrigger = <Msg>(h: Html.H<Msg>, dialog: CommandDialogParts) =>
  dialog.trigger(h.button.attr("data-slot", "command-dialog-trigger"))

/** The layer that dims and blurs the page. `CommandDialogPopup` draws it. `undefined` in a nested dialog. */
export const CommandDialogBackdrop = <Msg>(
  h: Html.H<Msg>,
  dialog: CommandDialogParts,
  options: ClassOption = {}
) =>
  dialog.backdrop(
    h.div
      .class(cn(
        "fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-all duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
        options.class
      ))
      .attr("data-slot", "command-dialog-backdrop")
  )

/** The layer that places the palette on the screen. `CommandDialogPopup` draws it. */
export const CommandDialogViewport = <Msg>(
  h: Html.H<Msg>,
  dialog: CommandDialogParts,
  options: ClassOption = {}
) =>
  dialog.viewport(
    h.div
      .class(cn(
        "fixed inset-0 z-50 flex flex-col items-center px-4 py-[max(--spacing(4),4vh)] sm:py-[10vh]",
        options.class
      ))
      .attr("data-slot", "command-dialog-viewport")
  )

/**
 * The palette's box, with its backdrop and its viewport. It has no title, so
 * name it. `undefined` while the dialog is closed, so chain with `?.`:
 * `CommandDialogPopup(h, dialog)?.attr("aria-label", "Command palette").children(...)`.
 * To keep it in the page, hidden, while the dialog is closed, set the kit
 * `Dialog`'s `keepMounted` prop.
 */
export const CommandDialogPopup = <Msg>(
  h: Html.H<Msg>,
  dialog: CommandDialogParts,
  options: ClassOption = {}
) => {
  const portal = CommandDialogPortal(h, dialog)
  if (portal === undefined) return undefined
  return dialog
    .popup(
      h.div
        .class(cn(
          "relative row-start-2 flex max-h-105 min-h-0 w-full min-w-0 max-w-xl -translate-y-[calc(1.25rem*var(--nested-dialogs))] scale-[calc(1-0.1*var(--nested-dialogs))] flex-col rounded-2xl border bg-popover not-dark:bg-clip-padding text-popover-foreground opacity-[calc(1-0.1*var(--nested-dialogs))] shadow-lg/5 outline-none transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:bg-muted/72 before:shadow-[0_1px_--theme(--color-black/4%)] data-nested:data-ending-style:translate-y-8 data-nested:data-starting-style:translate-y-8 data-nested-dialog-open:origin-top data-ending-style:scale-98 data-starting-style:scale-98 data-ending-style:opacity-0 data-starting-style:opacity-0 not-data-nested:**:data-[slot=scroll-area-viewport]:not-in-data-nested:data-has-overflow-y:pe-1 data-nested:**:data-[slot=scroll-area-viewport]:data-has-overflow-y:pe-1 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
          options.class
        ))
        .attr("data-slot", "command-dialog-popup")
    )
    // The popup is what the caller chains children on: its layers go around it once it is built.
    .forward((popup) =>
      portal.children(
        CommandDialogBackdrop(h, dialog),
        CommandDialogViewport(h, dialog).children(popup)
      )
    )
}

/**
 * The palette's search input, large and without a frame. Chain the native
 * attributes on the result, which is the `<input>`:
 * `CommandInput(h, command).attr("placeholder", "Search for commands...")`.
 * It draws a search icon unless given another `startAddon`. It has the
 * `autofocus` attribute, so the dialog around it focuses it as it opens:
 * chain `.attr("autofocus", undefined)` to leave the focus where it is. An
 * input drawn later, as for another page of an open palette, is focused by
 * the `update` that draws it: chain `.ref(Search)`, with
 * `const Search = Html.ref("Search", "input")`, and
 * `$.run(HtmlCommand.focus(Search, () => Component.noop))`.
 */
export const CommandInput = <Msg, R = never>(
  h: Html.H<Msg>,
  command: CommandParts,
  options: AutocompleteInputOptions<Msg, R> = {}
) =>
  AutocompleteInput(h, command, {
    ...options,
    size: options.size ?? "lg",
    startAddon: options.startAddon ?? SearchIcon(h),
    class: cn(
      "border-transparent! bg-transparent! shadow-none before:hidden has-focus-visible:ring-0",
      options.class
    )
  })
    .attr("autofocus", "")
    .forward((input) => h.div.class("px-2.5 py-1.5").children(input))

/**
 * The scrolling list of commands. Draw `command.groups`, or `command.items`
 * when there are none: they hold the commands that match the text.
 * `CommandList(h, command, { children: command.items.map((item) => CommandItem(h, command, { value: item.value }).children(item.label)) })`.
 */
export const CommandList = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  command: CommandParts,
  options: AutocompleteListOptions<Msg, C> = {}
) =>
  AutocompleteList(h, command, {
    ...options,
    class: cn("not-empty:scroll-py-2 not-empty:p-2", options.class),
    element: (options.element ?? h.div).attr("data-slot", "command-list")
  })

/** The message for a text no command matches. It takes no room while there are commands. */
export const CommandEmpty = <Msg>(h: Html.H<Msg>, command: CommandParts, options: ClassOption = {}) =>
  AutocompleteEmpty(h, command, { class: cn("not-empty:py-6", options.class) }).attr("data-slot", "command-empty")

/**
 * The raised sheet around `CommandEmpty` and `CommandList`, between the input
 * and the footer. Its bottom corners go by what comes right after it: with a
 * `CommandFooter`, make that its next sibling, with no element around either:
 * `CommandDialogPopup(h, dialog)?.children(CommandInput(h, command), CommandPanel(h).children(...), CommandFooter(h).children(...))`.
 */
export const CommandPanel = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn(
    "relative -mx-px not-has-[+[data-slot=command-footer]]:-mb-px min-h-0 rounded-t-xl not-has-[+[data-slot=command-footer]]:rounded-b-2xl border border-b-0 bg-popover bg-clip-padding shadow-xs/5 [clip-path:inset(0_1px)] not-has-[+[data-slot=command-footer]]:[clip-path:inset(0_1px_1px_1px_round_0_0_calc(var(--radius-2xl)-1px)_calc(var(--radius-2xl)-1px))] before:pointer-events-none before:absolute before:inset-0 before:rounded-t-[calc(var(--radius-xl)-1px)] **:data-[slot=scroll-area-scrollbar]:mt-2",
    options.class
  ))

/**
 * A run of commands under a `CommandGroupLabel`. `group` is the `group` of
 * the items inside. Draw one for each of `command.groups`, with its `items`
 * as `CommandItem`s and a `CommandSeparator` after it.
 */
export const CommandGroup = <Msg>(
  h: Html.H<Msg>,
  command: CommandParts,
  options: ClassOption & { readonly group: string }
) => AutocompleteGroup(h, command, options).attr("data-slot", "command-group")

/** The name above a group's commands. `group` is the same as the `CommandGroup`'s around it. */
export const CommandGroupLabel = <Msg>(
  h: Html.H<Msg>,
  command: CommandParts,
  options: ClassOption & { readonly group: string }
) => AutocompleteGroupLabel(h, command, options).attr("data-slot", "command-group-label")

/**
 * One command, by the `value` it has in the palette's `items`:
 * `CommandItem(h, command, { value: item.value }).children(h.span.class("flex-1").children(item.label), CommandShortcut(h).children("⌘N"))`.
 */
export const CommandItem = <Msg>(
  h: Html.H<Msg>,
  command: CommandParts,
  options: ClassOption & { readonly value: string }
) =>
  AutocompleteItem(h, command, {
    // The kit marks the commands disabled on their own, not those of a disabled palette, which still shows them.
    class: cn("py-1.5", command.disabled && "pointer-events-none opacity-64", options.class),
    value: options.value
  }).attr("data-slot", "command-item")

/** The line after a group. The last one in the list is hidden. */
export const CommandSeparator = <Msg>(h: Html.H<Msg>, command: CommandParts, options: ClassOption = {}) =>
  AutocompleteSeparator(h, command, { class: cn("my-2", options.class) }).attr("data-slot", "command-separator")

/** The keys that run a command, at the end of its `CommandItem`. */
export const CommandShortcut = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.kbd,
    "command-shortcut",
    "ms-auto font-medium font-sans text-muted-foreground/72 text-xs tracking-widest",
    options.class
  )

/** The line of hints under the `CommandPanel`. */
export const CommandFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.div,
    "command-footer",
    "flex items-center justify-between gap-2 rounded-b-[calc(var(--radius-2xl)-1px)] border-t px-5 py-3 text-muted-foreground text-xs",
    options.class
  )
