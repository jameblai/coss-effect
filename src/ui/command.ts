import { cn } from "#lib/cn"
import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { SearchIcon } from "#lib/icons"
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
import { type DialogParts, DialogPortal } from "#ui/dialog"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

/** What a `Dialog`'s `view` closure receives. */
export type CommandDialogParts = DialogParts

/** What the `view` closure of an `Autocomplete` with `commandDefaults` receives. */
export type CommandParts = AutocompleteParts

/**
 * The button that opens the palette, without a look of its own:
 * `Button(h, { element: CommandDialogTrigger(h, dialog), variant: "outline" }).children("Search")`.
 * When there are several, give each an `id` through `element`.
 *
 * In a container that styles its children, such as a `Group`, call `Dialog`
 * around the container and return the container from its `view`.
 */
export const CommandDialogTrigger = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  dialog: CommandDialogParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  dialog.trigger(styled(elementOr(options.element, h.button), "command-dialog-trigger", options.class))

/** The layer that dims and blurs the page. `CommandDialogPopup` draws it. `undefined` in a nested dialog. */
export const CommandDialogBackdrop = <Msg>(h: Html.H<Msg>, dialog: CommandDialogParts, options: ClassOption = {}) =>
  dialog.backdrop(
    styled(
      h.div,
      "command-dialog-backdrop",
      "fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-all duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
      options.class
    )
  )

/** The layer that places the palette on the screen. `CommandDialogPopup` draws it. */
export const CommandDialogViewport = <Msg>(h: Html.H<Msg>, dialog: CommandDialogParts, options: ClassOption = {}) =>
  dialog.viewport(
    styled(
      h.div,
      "command-dialog-viewport",
      "fixed inset-0 z-50 flex flex-col items-center px-4 py-[max(--spacing(4),4vh)] sm:py-[10vh]",
      options.class
    )
  )

/**
 * The palette's box, with the layers that place it. It has no title, so name
 * it. `undefined` while the dialog is closed:
 * `CommandDialogPopup(h, dialog)?.attr("aria-label", "Command palette").children(...)`.
 *
 * Call the `Autocomplete` in it, not around it, so each opening starts on the
 * first command, and return its parts in a wrapper without a box,
 * `h.div.class("contents")`.
 */
export const CommandDialogPopup = <Msg>(h: Html.H<Msg>, dialog: CommandDialogParts, options: ClassOption = {}) => {
  const portal = DialogPortal(h, dialog)
  if (portal === undefined) return undefined
  return dialog
    .popup(
      styled(
        h.div,
        "command-dialog-popup",
        "relative row-start-2 flex max-h-105 min-h-0 w-full min-w-0 max-w-xl -translate-y-[calc(1.25rem*var(--nested-dialogs))] scale-[calc(1-0.1*var(--nested-dialogs))] flex-col rounded-2xl border bg-popover not-dark:bg-clip-padding text-popover-foreground opacity-[calc(1-0.1*var(--nested-dialogs))] shadow-lg/5 outline-none transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:bg-muted/72 before:shadow-[0_1px_--theme(--color-black/4%)] data-nested:data-ending-style:translate-y-8 data-nested:data-starting-style:translate-y-8 data-nested-dialog-open:origin-top data-ending-style:scale-98 data-starting-style:scale-98 data-ending-style:opacity-0 data-starting-style:opacity-0 not-data-nested:**:data-[slot=scroll-area-viewport]:not-in-data-nested:data-has-overflow-y:pe-1 data-nested:**:data-[slot=scroll-area-viewport]:data-has-overflow-y:pe-1 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        options.class
      )
    )
    .forward((popup) =>
      portal.children(
        CommandDialogBackdrop(h, dialog),
        CommandDialogViewport(h, dialog).children(popup)
      )
    )
}

/**
 * What makes an `Autocomplete` a command palette, for its `props`:
 * `Autocomplete(h, { props: { ...commandDefaults, value, items }, ... })`. The
 * list always shows, with a command highlighted. Picking one sends `Updated`
 * with the reason `"item-press"` and the command's label: run it there, and
 * close the dialog.
 *
 * `open` stays `false`: it is for a popup, which a palette has none of, and
 * leaves Escape to the dialog around the palette.
 */
export const commandDefaults = { autoHighlight: "always", inline: true, keepHighlight: true, open: false } as const

/**
 * The palette's search input, which returns the `<input>`:
 * `CommandInput(h, command).attr("placeholder", "Search for commands...")`.
 *
 * It has the `autofocus` attribute, so the dialog around it focuses it as it
 * opens. An input drawn later, as for another page of an open palette, is
 * focused by the `update` that draws it, with a `ref` and `HtmlCommand.focus`.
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
 * The scrolling list. Draw `command.items` in it, or `command.groups`: they
 * hold the commands that match the text.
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
    element: styled(options.element ?? h.div, "command-list")
  })

/** The message for a text no command matches. It takes no room while there are commands. */
export const CommandEmpty = <Msg>(h: Html.H<Msg>, command: CommandParts, options: ClassOption = {}) =>
  AutocompleteEmpty(h, command, { class: cn("not-empty:py-6", options.class) }).attr("data-slot", "command-empty")

/**
 * The raised sheet around `CommandEmpty` and `CommandList`, between the input
 * and the footer. Its bottom corners go by what comes right after it, so put
 * no element between it and the `CommandFooter`.
 */
export const CommandPanel = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn(
    "relative -mx-px not-has-[+[data-slot=command-footer]]:-mb-px min-h-0 rounded-t-xl not-has-[+[data-slot=command-footer]]:rounded-b-2xl border border-b-0 bg-popover bg-clip-padding shadow-xs/5 [clip-path:inset(0_1px)] not-has-[+[data-slot=command-footer]]:[clip-path:inset(0_1px_1px_1px_round_0_0_calc(var(--radius-2xl)-1px)_calc(var(--radius-2xl)-1px))] before:pointer-events-none before:absolute before:inset-0 before:rounded-t-[calc(var(--radius-xl)-1px)] **:data-[slot=scroll-area-scrollbar]:mt-2",
    options.class
  ))

/**
 * A run of commands under a `CommandGroupLabel` with the same `group`. Draw
 * one for each of `command.groups`, with its `items` and a `CommandSeparator`
 * after it.
 */
export const CommandGroup = <Msg>(
  h: Html.H<Msg>,
  command: CommandParts,
  options: ClassOption & { readonly group: string }
) => AutocompleteGroup(h, command, options).attr("data-slot", "command-group")

export const CommandGroupLabel = <Msg>(
  h: Html.H<Msg>,
  command: CommandParts,
  options: ClassOption & { readonly group: string }
) => AutocompleteGroupLabel(h, command, options).attr("data-slot", "command-group-label")

/**
 * One command, by its `value` in the palette's `items`:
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

export { DialogPortal as CommandDialogPortal }
