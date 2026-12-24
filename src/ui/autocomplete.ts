import { type Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { type Autocomplete, type AutocompleteFilter, type InputElement, menuFilter } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronsUpDownIcon, XIcon } from "#lib/icons"
import { popupInBodyStyle } from "#lib/popup"
import { Input, type InputSize } from "#ui/input"
import { ScrollArea } from "#ui/scroll-area"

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
 * `limit` props set which those are, and `autocompleteFilter` helps a filter
 * of your own.
 */
export const autocompleteDefaults = { align: "start", side: "bottom", sideOffset: 4 } as const

/** The options of `AutocompleteFilter`. */
export interface AutocompleteFilterOptions extends Intl.CollatorOptions {
  /** The language to compare in, such as `"fr"`. The browser's when left out. */
  readonly locale?: string | undefined
}

/**
 * The matching an autocomplete does, for a filter of your own: `contains`,
 * `startsWith` and `endsWith` of a text and a query. It ignores case, accents
 * and punctuation unless the `Intl.Collator` options say otherwise. Pass
 * what it keeps as the `filteredItems` prop, or use it on a server's answers:
 * `filteredItems: items.filter((item) => autocompleteFilter({ sensitivity: "base" }).contains(item.label, model.text))`.
 */
export const autocompleteFilter = (options: AutocompleteFilterOptions = {}): AutocompleteFilter => menuFilter(options)

interface ClassOption {
  readonly class?: string | undefined
}

type ButtonBuilder<Msg> = ReturnType<Html.H<Msg>["button"]["attr"]>
type DivBuilder<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>

/**
 * An empty, invisible element before the input while the suggestions show. The
 * design tells an addon or a chip right before the input from one with
 * something between them, and spaces an open autocomplete by it.
 */
const openMark = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts) => {
  const popup = autocomplete.popup(h.div).elementAttrs
  const surrounded = popup["role"] !== "dialog" || popup["aria-modal"] === "true"
  return autocomplete.open && !autocomplete.inline && surrounded &&
    h.span.key("open-mark").attrs({
      "aria-hidden": "true",
      style:
        "clip-path:inset(50%);overflow:hidden;white-space:nowrap;border:0;padding:0;width:1px;height:1px;margin:-1px;position:absolute"
    })
}

/** Drops what the kit says of an input that isn't true of this one: a popup it has none of, an option it can't pick. */
const inputState = <Msg, R>(autocomplete: AutocompleteParts, input: InputElement<Msg, R>): InputElement<Msg, R> => {
  const own = input.elementAttrs
  return input.attrs({
    "aria-activedescendant": autocomplete.disabled ? undefined : own["aria-activedescendant"],
    "data-popup-side": autocomplete.inline ? undefined : own["data-popup-side"],
    "data-required": undefined
  })
}

/** The state that a field's `control` gave the input, for the frame around it and the trigger beside it. */
const fieldStateOf = <Msg, R>(input: View.Node<Msg, R> | undefined) => {
  const element = input?._tag === "Element" ? input : undefined
  const attrs = element?.attrs ?? {}
  const describedBy = element?.owned?.flatMap(({ tokens }) => tokens["aria-describedby"] ?? []).join(" ")
  return {
    frame: {
      "data-dirty": attrs["data-dirty"],
      "data-filled": attrs["data-filled"],
      "data-focused": attrs["data-focused"],
      "data-invalid": attrs["data-invalid"],
      "data-touched": attrs["data-touched"],
      "data-valid": attrs["data-valid"]
    },
    describedBy: describedBy === "" ? undefined : describedBy,
    invalid: attrs["data-invalid"] !== undefined && attrs["aria-invalid"] === "true"
  }
}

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
 * `view: (autocomplete) => InputGroupAddon(h).children(Button(h, { element: AutocompleteTrigger(h, autocomplete) }), AutocompletePopup(h, autocomplete)?.children(...))`.
 */
export const AutocompleteTrigger = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: AutocompleteTriggerOptions<Msg> = {}
) =>
  autocomplete.trigger(
    styled(options.element ?? h.button, "autocomplete-trigger", options.class)
      .forward((button) => button.attr("data-required", undefined))
  )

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
      (options.element ?? h.input as InputElement<Msg, R>)
        .attr("data-slot", "autocomplete-input")
        .forward((node) => inputState(autocomplete, node))
    ),
    // `Input` writes the disabled state itself.
    props: { disabled: autocomplete.disabled },
    size,
    class: cn(
      hasAddon &&
        "data-[size=sm]:*:data-[slot=autocomplete-input]:ps-[calc(--spacing(7.5)-1px)] *:data-[slot=autocomplete-input]:ps-[calc(--spacing(8.5)-1px)] sm:data-[size=sm]:*:data-[slot=autocomplete-input]:ps-[calc(--spacing(7)-1px)] sm:*:data-[slot=autocomplete-input]:ps-[calc(--spacing(8)-1px)]",
      size === "sm"
        ? "has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:*:data-[slot=autocomplete-input]:pe-6.5"
        : "has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:*:data-[slot=autocomplete-input]:pe-7",
      options.class
    )
  }).forward((node) => {
    const input = View.build(node, [])
    const field = fieldStateOf(input.children[0])
    return autocomplete
      .inputGroup(
        h.div
          .class("relative not-has-[>*.w-full]:w-fit w-full text-foreground has-disabled:opacity-64")
          .attr("data-slot", "autocomplete-input-group")
          .attrs(field.frame)
          .forward((group) => autocomplete.inline ? group.attr("data-popup-side", undefined) : group)
      )
      .children(
        hasAddon &&
          h.div
            .class(
              "pointer-events-none absolute inset-y-0 start-px z-10 flex items-center ps-[calc(--spacing(3)-1px)] opacity-80 has-[+[data-size=sm]]:ps-[calc(--spacing(2.5)-1px)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:-mx-0.5"
            )
            .attrs({ "aria-hidden": "true", "data-slot": "autocomplete-start-addon" })
            .children(options.startAddon),
        openMark(h, autocomplete),
        // Keyed, so the input keeps its focus as the elements around it come and go.
        { ...input, elementKey: "input" },
        options.showTrigger === true &&
          AutocompleteTrigger(h, autocomplete, {
            ...options.triggerProps,
            class: options.triggerProps?.class ?? inputButton(size)
          })
            .attrs({
              ...field.frame,
              "aria-describedby": field.describedBy,
              "aria-invalid": field.invalid ? "true" : undefined
            })
            .children(
              autocomplete
                .icon(
                  h.span
                    .attr("data-slot", "autocomplete-icon")
                    .forward((icon) => icon.attr("data-popup-open", undefined))
                )
                .children(ChevronsUpDownIcon(h))
            ),
        options.showClear === true &&
          AutocompleteClear(h, autocomplete, {
            ...options.clearProps,
            class: options.clearProps?.class ?? inputButton(size)
          })
      )
  })
}

/** The options of `AutocompletePopup`. */
export interface AutocompletePopupOptions<Msg> extends ClassOption {
  /** The caller's `h.div` for the popup itself. `h.div` when left out. */
  readonly element?: DivBuilder<Msg> | undefined
  /** `keepMounted: true` keeps the popup in the page, hidden, while the autocomplete is closed. */
  readonly portalProps?: { readonly keepMounted?: boolean | undefined } | undefined
}

/**
 * The box of suggestions, with the layers that place it. Chain its content:
 * `AutocompletePopup(h, autocomplete)?.children(AutocompleteEmpty(h, autocomplete).children("No results"), AutocompleteList(h, autocomplete, { children }))`.
 * `undefined` while the autocomplete is closed. `class` goes on the box, and
 * what is chained goes on the element inside it that holds the content. Where
 * it shows is the autocomplete's own props: see `autocompleteDefaults`.
 */
export const AutocompletePopup = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: AutocompletePopupOptions<Msg> = {}
) => {
  if (!autocomplete.mounted && options.portalProps?.keepMounted !== true) return undefined
  return autocomplete
    .popup(
      styled(
        options.element ?? h.div,
        "autocomplete-popup",
        "flex max-h-[min(var(--available-height),23rem)] flex-1 flex-col text-foreground"
      )
    )
    .forward((popup) =>
      autocomplete
        .positioner(
          h.div
            .class("z-50 select-none")
            .attrs({ "data-slot": "autocomplete-positioner", hidden: autocomplete.mounted ? undefined : "" })
            // The positioner is a popover: undo the colours and the scrolling a browser gives one. `select-none` stays.
            .style({ ...popupInBodyStyle, userSelect: "none", backgroundColor: "transparent", color: "inherit", overflow: "visible" })
        )
        .children(
          h.span
            .class(cn(
              "relative flex max-h-full min-w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding shadow-lg/5 transition-[scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
              options.class
            ))
            .children(popup)
        )
    )
}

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
      // A list may only hold options and groups, so the line is drawn for the eye alone.
      .forward((separator) => separator.attrs({ role: "presentation", "aria-orientation": undefined }))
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

/** The input's text, as plain text with no element around it. */
export const AutocompleteValue = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts) =>
  View.build(autocomplete.value(h.span), []).children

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
  // The input of a list drawn without a popup names the highlighted option on the list too.
  const highlighted = autocomplete.inline && !autocomplete.disabled ? autocomplete.input(h.input).elementAttrs["aria-activedescendant"] : undefined
  const list = autocomplete
    .list(
      styled(
        options.element ?? h.div,
        "autocomplete-list",
        "not-empty:scroll-py-1 not-empty:p-1 in-data-has-overflow-y:pe-3",
        options.class
      )
    )
    .attr("aria-activedescendant", highlighted)
    .children(options.children ?? [])
  return ScrollArea(h, {
    // The list's own id: it tells the lists of several autocompletes in one view apart.
    key: list.elementAttrs["id"],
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
