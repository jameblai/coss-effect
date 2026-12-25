import { cn } from "#lib/cn"
import { type ClassOption, type ElementOf, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { ChevronsUpDownIcon, XIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"
import { Input, type InputSize } from "#ui/input"
import { ScrollArea } from "#ui/scroll-area"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Autocomplete, InputElement } from "effect/ui/kit"

/** What an `Autocomplete`'s `view` closure receives. */
export type AutocompleteParts = Component.Headless.Parts<typeof Autocomplete>

/**
 * The placement of this design, for the autocomplete's `props`:
 * `Autocomplete(h, { props: { ...autocompleteDefaults, open, value, items }, ... })`.
 */
export const autocompleteDefaults = { align: "start", sideOffset: 4 } as const

interface ClearOptions<Msg> extends ClassOption, ElementOption<ElementOf<Msg, "button">> {
  /** Keeps the button drawn while there is no text to clear. */
  readonly keepMounted?: boolean | undefined
}

/** What `AutocompleteInput` takes. */
export interface AutocompleteInputOptions<Msg, R = never> extends ClassOption, ElementOption<InputElement<Msg, R>> {
  /** `"sm"`, `"default"` or `"lg"`, or a number for the native `size` attribute. */
  readonly size?: InputSize | undefined
  /** Draws a button inside the input that shows the suggestions. */
  readonly showTrigger?: boolean | undefined
  /** Draws a button inside the input that clears the text, in place of the trigger while there is some. */
  readonly showClear?: boolean | undefined
  /** What to draw inside the start of the input, such as `SearchIcon(h)`. */
  readonly startAddon?: View.Content<Msg> | string | undefined
  /** Options for the trigger. A `class` replaces the button's own classes. */
  readonly triggerProps?: ClassOption & ElementOption<ElementOf<Msg, "button">> | undefined
  /** Options for the clear button. A `class` is added to the classes of `AutocompleteClear`. */
  readonly clearProps?: ClearOptions<Msg> | undefined
}

/**
 * The text input in its frame, with the buttons and the addon inside it. It
 * returns the `<input>`, so chain the native attributes on it:
 * `AutocompleteInput(h, autocomplete, { showClear: true }).attr("placeholder", "Search")`.
 * `class` goes on the frame. In a field, pass `element: field.control(h.input)`.
 */
export const AutocompleteInput = <Msg, R = never>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: AutocompleteInputOptions<Msg, R> = {}
) => {
  const size = options.size ?? "default"
  const button = cn(
    "absolute top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-transparent opacity-80 outline-none transition-colors pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:opacity-100 has-[+[data-slot=autocomplete-clear]]:hidden sm:size-7 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    size === "sm" ? "end-0" : "end-0.5"
  )
  return Input(h, {
    element: autocomplete.input(
      styled<InputElement<Msg, R>>(options.element ?? h.input, "autocomplete-input")
    ),
    size,
    class: cn(
      options.startAddon !== undefined &&
        "data-[size=sm]:*:data-[slot=autocomplete-input]:ps-[calc(--spacing(7.5)-1px)] *:data-[slot=autocomplete-input]:ps-[calc(--spacing(8.5)-1px)] sm:data-[size=sm]:*:data-[slot=autocomplete-input]:ps-[calc(--spacing(7)-1px)] sm:*:data-[slot=autocomplete-input]:ps-[calc(--spacing(8)-1px)]",
      size === "sm"
        ? "has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:*:data-[slot=autocomplete-input]:pe-6.5"
        : "has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:*:data-[slot=autocomplete-input]:pe-7",
      options.class
    )
  }).forward((input) =>
    autocomplete
      .inputGroup(
        styled(
          h.div,
          "autocomplete-input-group",
          "relative not-has-[>*.w-full]:w-fit w-full text-foreground has-disabled:opacity-64"
        )
      )
      .children(
        options.startAddon !== undefined &&
          styled(
            h.div,
            "autocomplete-start-addon",
            "pointer-events-none absolute inset-y-0 start-px z-10 flex items-center ps-[calc(--spacing(3)-1px)] opacity-80 has-[+[data-size=sm]]:ps-[calc(--spacing(2.5)-1px)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:-mx-0.5",
            // A small one takes the room of the other sizes while the suggestions show.
            "in-data-popup-open:ps-[calc(--spacing(3)-1px)]!"
          )
            .attr("aria-hidden", "true")
            .children(options.startAddon),
        input,
        options.showTrigger === true &&
          AutocompleteTrigger(h, autocomplete, {
            ...options.triggerProps,
            class: options.triggerProps?.class ?? button
          }).children(autocomplete.icon(styled(h.span, "autocomplete-icon")).children(ChevronsUpDownIcon(h))),
        options.showClear === true &&
          AutocompleteClear(h, autocomplete, {
            ...options.clearProps,
            class: options.clearProps?.class ?? button
          })
      )
  )
}

/**
 * The box of suggestions, with the layers that place it. Draw it whether the
 * autocomplete is open or not:
 * `AutocompletePopup(h, autocomplete).children(AutocompleteEmpty(h, autocomplete).children("No results"), AutocompleteList(h, autocomplete, { children }))`.
 * `class` goes on the box, and what is chained on the element inside it that
 * holds the content.
 */
export const AutocompletePopup = <Msg>(
  h: Html.H<Msg>,
  autocomplete: Pick<AutocompleteParts, "popup" | "positioner">,
  options: ClassOption = {}
) =>
  autocomplete
    .popup(
      styled(
        h.div,
        "autocomplete-popup",
        "flex max-h-[min(var(--available-height),23rem)] flex-1 flex-col text-foreground"
      )
    )
    .forward((popup) =>
      autocomplete
        // Without a `data-slot`: it stays beside the input, where a group's selectors would count it as a control.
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
 * One suggestion, by its `value` in the autocomplete's `items`:
 * `AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)`.
 */
export const AutocompleteItem = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption & { readonly value: string }
) =>
  autocomplete.item({
    element: styled(
      h.div,
      "autocomplete-item",
      "flex min-h-8 cursor-default select-none items-center rounded-sm px-2 py-1 text-base outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm",
      options.class
    ),
    value: options.value
  })

/** The line between two groups. The last one in the list is hidden. */
export const AutocompleteSeparator = <Msg>(
  h: Html.H<Msg>,
  autocomplete: Pick<AutocompleteParts, "separator">,
  options: ClassOption = {}
) =>
  autocomplete.separator(
    styled(h.div, "autocomplete-separator", "mx-2 my-1 h-px bg-border last:hidden", options.class)
  )

/**
 * A run of suggestions under an `AutocompleteGroupLabel` with the same
 * `group`. Draw one for each of `autocomplete.groups`, with its `items`.
 */
export const AutocompleteGroup = <Msg>(
  h: Html.H<Msg>,
  autocomplete: Pick<AutocompleteParts, "group">,
  options: ClassOption & { readonly group: string }
) =>
  autocomplete.group({
    element: styled(h.div, "autocomplete-group", "[[role=group]+&]:mt-1.5", options.class),
    group: options.group
  })

export const AutocompleteGroupLabel = <Msg>(
  h: Html.H<Msg>,
  autocomplete: Pick<AutocompleteParts, "groupLabel">,
  options: ClassOption & { readonly group: string }
) =>
  autocomplete.groupLabel({
    element: styled(
      h.div,
      "autocomplete-group-label",
      "px-2 py-1.5 font-medium text-muted-foreground text-xs",
      options.class
    ),
    group: options.group
  })

/** The message for a text nothing matches. It takes no room while there are suggestions. */
export const AutocompleteEmpty = <Msg>(
  h: Html.H<Msg>,
  autocomplete: Pick<AutocompleteParts, "empty">,
  options: ClassOption = {}
) =>
  autocomplete.empty(
    styled(
      h.div,
      "autocomplete-empty",
      "not-empty:p-2 text-center text-base text-muted-foreground sm:text-sm",
      options.class
    )
  )

/** A row of suggestions, for an autocomplete with `grid`. Draw one for each of a group's `rows`. */
export const AutocompleteRow = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts, options: ClassOption = {}) =>
  autocomplete.row(styled(h.div, "autocomplete-row", options.class))

/** The input's text, in a `<span>`. */
export const AutocompleteValue = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts) => autocomplete.value(h.span)

/** What `AutocompleteList` takes. The `element` is for attributes of the list, inside the box that scrolls. */
export interface AutocompleteListOptions<Msg, C extends View.Children<Msg>>
  extends ClassOption, ElementOption<ElementOf<Msg, "div">>
{
  readonly children?: C | undefined
}

/**
 * The scrolling list. Draw `autocomplete.items` in it, or
 * `autocomplete.groups`: they hold the suggestions that match the text.
 * `AutocompleteList(h, autocomplete, { children: autocomplete.items.map((item) => AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)) })`.
 */
export const AutocompleteList = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  autocomplete: Pick<AutocompleteParts, "list">,
  options: AutocompleteListOptions<Msg, C> = {}
) =>
  ScrollArea(h, {
    overscrollContain: true,
    scrollbarGutter: true,
    scrollFade: true,
    children: [
      autocomplete
        .list(
          styled(
            options.element ?? h.div,
            "autocomplete-list",
            "not-empty:scroll-py-1 not-empty:p-1 in-data-has-overflow-y:pe-3",
            options.class
          )
        )
        .children(options.children ?? [])
    ]
  })

/**
 * The button that clears the text, with its icon. `undefined` while there is
 * none, unless `keepMounted`. `AutocompleteInput` draws one with `showClear`.
 */
export const AutocompleteClear = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClearOptions<Msg> = {}
) =>
  autocomplete
    .clear({
      element: styled(
        options.element ?? h.button,
        "autocomplete-clear",
        "absolute end-0.5 top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-transparent opacity-80 outline-none transition-[color,background-color,box-shadow,opacity] pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:opacity-100 sm:size-7 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        options.class
      ),
      keepMounted: options.keepMounted
    })
    ?.children(XIcon(h))

/** A line for a message such as a result count. Screen readers announce it when it changes. */
export const AutocompleteStatus = <Msg>(
  h: Html.H<Msg>,
  autocomplete: Pick<AutocompleteParts, "status">,
  options: ClassOption = {}
) =>
  autocomplete.status(
    styled(
      h.div,
      "autocomplete-status",
      "px-3 py-2 font-medium text-muted-foreground text-xs empty:m-0 empty:p-0",
      options.class
    )
  )

/**
 * The button that shows the suggestions, without a look of its own:
 * `Button(h, { element: AutocompleteTrigger(h, autocomplete), variant: "outline" }).children("Browse")`.
 * `AutocompleteInput` draws one with `showTrigger`.
 *
 * In a container that styles its children, such as an `InputGroupAddon`, call
 * `Autocomplete` around the container and return the container from its `view`.
 */
export const AutocompleteTrigger = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  autocomplete.trigger(styled(elementOr(options.element, h.button), "autocomplete-trigger", options.class))
