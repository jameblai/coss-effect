import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronsUpDownIcon, XIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"
import { Input, type InputSize } from "#ui/input"
import { ScrollArea } from "#ui/scroll-area"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Autocomplete, InputElement } from "effect/ui/kit"

/** What a kit `Autocomplete`'s `view` closure receives. */
export type AutocompleteParts = Component.Headless.Parts<typeof Autocomplete>

/**
 * Where this design places the suggestions: under the input, lined up with
 * its start, 4px away. Spread it into the kit component's props:
 * `Autocomplete(h, { props: { ...autocompleteDefaults, open, value, items }, ... })`.
 * Another placement goes after it, as props too: `side`, `align`, and an offset
 * along either.
 *
 * `items` are plain `{ value, label }` objects, with a `group` for a grouped
 * list. In the view, map over `autocomplete.items` or `autocomplete.groups`:
 * they hold the suggestions that match the text. The `filter`, `locale` and
 * `limit` props set which those are, and the kit's `makeAutocompleteFilter`
 * matches for a filter of your own, whose result is the `filteredItems` prop.
 */
export const autocompleteDefaults = { align: "start", sideOffset: 4 } as const

interface ClassOption {
  readonly class?: string | undefined
}

type ButtonBuilder<Msg> = ReturnType<Html.H<Msg>["button"]["attr"]>
type DivBuilder<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>

/** The options of `AutocompleteTrigger`. */
export interface AutocompleteTriggerOptions<Msg> extends ClassOption {
  /** The caller's `h.button`, to give it attributes such as an `aria-label`. `h.button` when left out. */
  readonly element?: ButtonBuilder<Msg> | undefined
}

/**
 * The button that shows the suggestions. `AutocompleteInput` draws one with
 * `showTrigger`. On its own it has no look: pass it to `Button`:
 * `Button(h, { element: AutocompleteTrigger(h, autocomplete), variant: "outline" }).children("Browse")`.
 *
 * Some containers' classes go by their direct children, such as an
 * `InputGroupAddon`'s and a `CardFooter`'s. Return the container itself from
 * the autocomplete's `view`, with no element of your own around the button and the popup:
 * `view: (autocomplete) => InputGroupAddon(h).children(Button(h, { element: AutocompleteTrigger(h, autocomplete) }), AutocompletePopup(h, autocomplete).children(...))`.
 */
export const AutocompleteTrigger = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: AutocompleteTriggerOptions<Msg> = {}
) => autocomplete.trigger(styled(options.element ?? h.button, "autocomplete-trigger", options.class))

/** The options of `AutocompleteClear`. */
export interface AutocompleteClearOptions<Msg> extends ClassOption {
  /** The caller's `h.button`, to give it attributes such as an `aria-label`. `h.button` when left out. */
  readonly element?: ButtonBuilder<Msg> | undefined
  /** Keeps the button drawn while there is no text to clear. */
  readonly keepMounted?: boolean | undefined
}

/**
 * The button that clears the text. `undefined` while there is none.
 * `AutocompleteInput` draws one with `showClear`.
 */
export const AutocompleteClear = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: AutocompleteClearOptions<Msg> = {}
) =>
  autocomplete.clear({
    element: styled(
      options.element ?? h.button,
      "autocomplete-clear",
      "absolute end-0.5 top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-transparent opacity-80 outline-none transition-[color,background-color,box-shadow,opacity] pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:opacity-100 sm:size-7 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      options.class
    ),
    keepMounted: options.keepMounted
  })?.children(XIcon(h))

const inputButton = (size: InputSize): string =>
  cn(
    "absolute top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-transparent opacity-80 outline-none transition-colors pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:opacity-100 has-[+[data-slot=autocomplete-clear]]:hidden sm:size-7 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    size === "sm" ? "end-0" : "end-0.5"
  )

/** The options of `AutocompleteInput`. */
export interface AutocompleteInputOptions<Msg, R = never> {
  /** `"sm"`, `"default"` or `"lg"`, or a number for the native `size` attribute. */
  readonly size?: InputSize | undefined
  /** Draws a button inside the input that shows the suggestions. */
  readonly showTrigger?: boolean | undefined
  /** Draws a button inside the input that clears the text, while there is some. It takes the place of the trigger. */
  readonly showClear?: boolean | undefined
  /** What to draw inside the start of the input, such as `SearchIcon(h)`. */
  readonly startAddon?: View.Content<Msg> | string | undefined
  /** Options for the trigger. A `class` replaces the button's own classes. */
  readonly triggerProps?: AutocompleteTriggerOptions<Msg> | undefined
  /** Options for the clear button. A `class` is added to the `AutocompleteClear` classes, in place of the ones for this spot. */
  readonly clearProps?: AutocompleteClearOptions<Msg> | undefined
  /** Classes for the frame around the input. */
  readonly class?: string | undefined
  /** The caller's `h.input`, to stack a part on it: `element: field.control(h.input)`. */
  readonly element?: InputElement<Msg, R> | undefined
}

/**
 * The text input, in its frame, with the buttons and the addon inside it.
 * Chain the native attributes on the result, which is the `<input>`:
 * `AutocompleteInput(h, autocomplete, { showClear: true }).attrs({ placeholder: "Search", "aria-label": "Search" })`.
 */
export const AutocompleteInput = <Msg, R = never>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: AutocompleteInputOptions<Msg, R> = {}
) => {
  const size = options.size ?? "default"
  const hasAddon = Boolean(options.startAddon)
  return Input(h, {
    element: autocomplete.input(
      (options.element ?? h.input as InputElement<Msg, R>).attr("data-slot", "autocomplete-input")
    ),
    size,
    class: cn(
      hasAddon &&
        "data-[size=sm]:*:data-[slot=autocomplete-input]:ps-[calc(--spacing(7.5)-1px)] *:data-[slot=autocomplete-input]:ps-[calc(--spacing(8.5)-1px)] sm:data-[size=sm]:*:data-[slot=autocomplete-input]:ps-[calc(--spacing(7)-1px)] sm:*:data-[slot=autocomplete-input]:ps-[calc(--spacing(8)-1px)]",
      size === "sm"
        ? "has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:*:data-[slot=autocomplete-input]:pe-6.5"
        : "has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:*:data-[slot=autocomplete-input]:pe-7",
      options.class
    )
  }).forward((input) =>
    autocomplete
      .inputGroup(
        h.div
          .class("relative not-has-[>*.w-full]:w-fit w-full text-foreground has-disabled:opacity-64")
          .attr("data-slot", "autocomplete-input-group")
      )
      .children(
        hasAddon &&
          h.div
            .class(cn(
              "pointer-events-none absolute inset-y-0 start-px z-10 flex items-center ps-[calc(--spacing(3)-1px)] opacity-80 has-[+[data-size=sm]]:ps-[calc(--spacing(2.5)-1px)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:-mx-0.5",
              // A small one takes the room of the other sizes while the suggestions show.
              "in-data-popup-open:ps-[calc(--spacing(3)-1px)]!"
            ))
            .attrs({ "aria-hidden": "true", "data-slot": "autocomplete-start-addon" })
            .children(options.startAddon),
        input,
        options.showTrigger === true &&
          AutocompleteTrigger(h, autocomplete, {
            ...options.triggerProps,
            class: options.triggerProps?.class ?? inputButton(size)
          }).children(
            autocomplete.icon(h.span.attr("data-slot", "autocomplete-icon")).children(ChevronsUpDownIcon(h))
          ),
        options.showClear === true &&
          AutocompleteClear(h, autocomplete, {
            ...options.clearProps,
            class: options.clearProps?.class ?? inputButton(size)
          })
      )
  )
}

/**
 * The box of suggestions, with the layers that place it. Chain its content:
 * `AutocompletePopup(h, autocomplete).children(AutocompleteEmpty(h, autocomplete).children("No results"), AutocompleteList(h, autocomplete, { children }))`.
 * `class` goes on the box, and what is chained goes on the element inside it
 * that holds the content. It stays in the page while closed, hidden. Where it
 * shows is the autocomplete's own props: see `autocompleteDefaults`.
 */
export const AutocompletePopup = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts, options: ClassOption = {}) =>
  autocomplete
    .popup(
      h.div
        .class("flex max-h-[min(var(--available-height),23rem)] flex-1 flex-col text-foreground")
        .attr("data-slot", "autocomplete-popup")
    )
    .forward((popup) =>
      autocomplete
        // It is in the top layer itself, so it drops the background and the scrolling a browser gives a popover.
        .positioner(h.div.class(cn(popupInBody, "z-50 select-none", "overflow-visible bg-transparent")))
        .children(
          h.span
            .class(cn(
              "relative flex max-h-full min-w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding shadow-lg/5 transition-[scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
              options.class
            ))
            .children(popup)
        )
    )

/**
 * One suggestion, by the `value` it has in the autocomplete's `items`:
 * `AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)`.
 */
export const AutocompleteItem = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption & { readonly value: string }
) =>
  autocomplete.item({
    element: h.div
      .class(cn(
        "flex min-h-8 cursor-default select-none items-center rounded-sm px-2 py-1 text-base outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm",
        options.class
      ))
      .attr("data-slot", "autocomplete-item"),
    value: options.value
  })

/** The line between two groups. */
export const AutocompleteSeparator = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption = {}
) =>
  autocomplete.separator(
    h.div
      .class(cn("mx-2 my-1 h-px bg-border last:hidden", options.class))
      .attr("data-slot", "autocomplete-separator")
  )

/**
 * A run of suggestions under an `AutocompleteGroupLabel`. `group` is the
 * `group` of the items inside. Draw one for each of `autocomplete.groups`,
 * with its `items` as `AutocompleteItem`s.
 */
export const AutocompleteGroup = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption & { readonly group: string }
) =>
  autocomplete.group({
    element: h.div
      .class(cn("[[role=group]+&]:mt-1.5", options.class))
      .attr("data-slot", "autocomplete-group"),
    group: options.group
  })

/** The name above a group's suggestions. `group` is the same as the `AutocompleteGroup`'s around it. */
export const AutocompleteGroupLabel = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption & { readonly group: string }
) =>
  autocomplete.groupLabel({
    element: h.div
      .class(cn("px-2 py-1.5 font-medium text-muted-foreground text-xs", options.class))
      .attr("data-slot", "autocomplete-group-label"),
    group: options.group
  })

/** The message for a text nothing matches. It takes no room while there are suggestions. */
export const AutocompleteEmpty = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption = {}
) =>
  autocomplete.empty(
    h.div
      .class(cn("not-empty:p-2 text-center text-base text-muted-foreground sm:text-sm", options.class))
      .attr("data-slot", "autocomplete-empty")
  )

/** A row of suggestions, for an autocomplete with `grid`. Draw one for each of a group's `rows`. */
export const AutocompleteRow = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts, options: ClassOption = {}) =>
  autocomplete.row(styled(h.div, "autocomplete-row", options.class))

/** The input's text, in a `<span>`. */
export const AutocompleteValue = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts) => autocomplete.value(h.span)

/** The options of `AutocompleteList`. */
export interface AutocompleteListOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** The caller's `h.div` for the list itself, to give it attributes. `h.div` when left out. */
  readonly element?: DivBuilder<Msg> | undefined
  /** The suggestions. */
  readonly children?: C | undefined
}

/**
 * The scrolling list of suggestions. Draw `autocomplete.items`, the ones that match the text:
 * `AutocompleteList(h, autocomplete, { children: autocomplete.items.map((item) => AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)) })`.
 */
export const AutocompleteList = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: AutocompleteListOptions<Msg, C> = {}
) => {
  const list = autocomplete
    .list(
      styled(
        options.element ?? h.div,
        "autocomplete-list",
        "not-empty:scroll-py-1 not-empty:p-1 in-data-has-overflow-y:pe-3",
        options.class
      )
    )
    .children(options.children ?? [])
  return ScrollArea(h, {
    overscrollContain: true,
    scrollbarGutter: true,
    scrollFade: true,
    children: [list]
  })
}

/** A line for a message such as a result count. Screen readers announce it when it changes. */
export const AutocompleteStatus = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption = {}
) =>
  autocomplete.status(
    h.div
      .class(cn("px-3 py-2 font-medium text-muted-foreground text-xs empty:m-0 empty:p-0", options.class))
      .attr("data-slot", "autocomplete-status")
  )
