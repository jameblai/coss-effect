import { cn } from "#lib/cn"
import { type ClassOption, type ElementOf, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { ChevronsUpDownIcon, XIcon } from "#lib/icons"
import {
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteList,
  type AutocompleteListOptions,
  AutocompletePopup,
  AutocompleteSeparator,
  AutocompleteStatus
} from "#ui/autocomplete"
import { Input, type InputSize } from "#ui/input"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Combobox, InputElement } from "effect/ui/kit"

/** What a `Combobox`'s `view` closure receives. */
export type ComboboxParts = Component.Headless.Parts<typeof Combobox>

/**
 * The placement of this design, for the combobox's `props`:
 * `Combobox(h, { props: { ...comboboxDefaults, open, value, inputValue, items }, ... })`.
 */
export const comboboxDefaults = { align: "start", sideOffset: 4 } as const

/** What a button drawn inside another part takes. A `class` replaces the button's own classes. */
interface ButtonOptions<Msg> extends ClassOption, ElementOption<ElementOf<Msg, "button">> {}

interface ClearOptions<Msg> extends ButtonOptions<Msg> {
  /** Keeps the button drawn while there is nothing to clear. */
  readonly keepMounted?: boolean | undefined
}

/**
 * The text input after the chips, as the last child of a `ComboboxChips`. In a
 * field, pass `element: field.control(h.input)`.
 */
export const ComboboxChipsInput = <Msg, E extends Styleable<"input"> = Html.H<Msg>["input"]>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & ElementOption<E> & {
    /** `"sm"`, `"default"` or `"lg"`, which sizes the whole `ComboboxChips`, or a number for the native `size` attribute. */
    readonly size?: InputSize | undefined
  } = {}
): ReturnType<E["attr"]> => {
  const size = options.size ?? "default"
  return combobox.input(
    styled(
      elementOr(options.element, h.input),
      "combobox-chips-input",
      // After a chip, it takes the room it has without one while the options show.
      "min-w-12 flex-1 text-base text-foreground outline-none sm:text-sm not-data-popup-open:[[data-slot=combobox-chip]+&]:ps-0.5",
      size === "sm" ? "ps-1.5" : "ps-2",
      // A named or a required input is in a boxless span, with the inputs that submit the value: the span has the
      // height that `ComboboxChips` gives its children, and follows the chip.
      "min-h-[inherit] not-data-popup-open:[[data-slot=combobox-chip]+*>&]:ps-0.5",
      options.class
    ).attrs({
      "data-size": typeof size === "string" ? size : undefined,
      size: typeof size === "number" ? String(size) : undefined
    })
  )
}

/**
 * The text input in its frame, with the buttons and the addon inside it. It
 * returns the `<input>`, so chain the native attributes on it:
 * `ComboboxInput(h, combobox).attrs({ placeholder: "Select a fruit", "aria-label": "Fruit" })`.
 * `class` goes on the frame. In a field, pass `element: field.control(h.input)`.
 */
export const ComboboxInput = <Msg, R = never>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & ElementOption<InputElement<Msg, R>> & {
    /** `"sm"`, `"default"` or `"lg"`, or a number for the native `size` attribute. */
    readonly size?: InputSize | undefined
    /** Draws a button inside the input that shows the options. On unless `false`. */
    readonly showTrigger?: boolean | undefined
    /** Draws a button inside the input that clears it, in place of the trigger once something is selected. */
    readonly showClear?: boolean | undefined
    /** What to draw inside the start of the input, such as `SearchIcon(h)`. */
    readonly startAddon?: View.Content<Msg> | string | undefined
    readonly triggerProps?: ButtonOptions<Msg> | undefined
    readonly clearProps?: ClearOptions<Msg> | undefined
  } = {}
) => {
  const size = options.size ?? "default"
  const button = cn(
    "absolute top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-transparent opacity-80 outline-none transition-opacity pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:opacity-100 has-[+[data-slot=combobox-clear]]:hidden sm:size-7 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    size === "sm" ? "end-0" : "end-0.5"
  )
  return Input(h, {
    element: combobox.input(styled<InputElement<Msg, R>>(options.element ?? h.input, "combobox-input")),
    size,
    // A named or a required input is in a boxless span, with the inputs that submit the value: hence `**:` for it, and
    // the radius it takes from its parent.
    class: cn(
      "has-disabled:opacity-100",
      "*:rounded-[inherit]",
      options.startAddon !== undefined &&
        "data-[size=sm]:**:data-[slot=combobox-input]:ps-[calc(--spacing(7.5)-1px)] **:data-[slot=combobox-input]:ps-[calc(--spacing(8.5)-1px)] sm:data-[size=sm]:**:data-[slot=combobox-input]:ps-[calc(--spacing(7)-1px)] sm:**:data-[slot=combobox-input]:ps-[calc(--spacing(8)-1px)]",
      size === "sm"
        ? "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:**:data-[slot=combobox-input]:pe-6.5"
        : "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:**:data-[slot=combobox-input]:pe-7",
      options.class
    )
  }).forward((input) =>
    // A plain element, not the kit's input group: without one, the popup is placed against the input itself.
    styled(
      h.div,
      "combobox-input-group",
      "relative not-has-[>*.w-full]:w-fit w-full text-foreground has-disabled:opacity-64"
    ).children(
      options.startAddon !== undefined &&
        styled(
          h.div,
          "combobox-start-addon",
          "pointer-events-none absolute inset-y-0 start-px z-10 flex items-center ps-[calc(--spacing(3)-1px)] opacity-80 has-[+[data-size=sm]]:ps-[calc(--spacing(2.5)-1px)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:-mx-0.5",
          // A small one takes the room of the other sizes while the options show.
          "has-[~*_[data-popup-open]]:ps-[calc(--spacing(3)-1px)]!"
        )
          .attr("aria-hidden", "true")
          .children(options.startAddon),
      input,
      options.showTrigger !== false &&
        ComboboxTrigger(h, combobox, {
          ...options.triggerProps,
          class: options.triggerProps?.class ?? button
        }).children(combobox.icon(styled(h.span, "combobox-icon")).children(ChevronsUpDownIcon(h))),
      options.showClear === true &&
        ComboboxClear(h, combobox, {
          ...options.clearProps,
          class: options.clearProps?.class ?? button
        })?.children(XIcon(h))
    )
  )
}

/**
 * The button that shows the options, without a look of its own.
 * `ComboboxInput` draws one. With the `inputInPopup` prop it is the combobox
 * itself, and shows the selected option:
 * `Button(h, { element: ComboboxTrigger(h, combobox), variant: "outline" }).children(ComboboxValue(h, combobox))`.
 *
 * In a container that styles its children, such as a `Group`, call `Combobox`
 * around the container and return the container from its `view`. With
 * `inputInPopup`, leave `name` out there, as it puts the button in a span, and
 * draw a hidden input outside.
 */
export const ComboboxTrigger = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  combobox.trigger(styled(elementOr(options.element, h.button), "combobox-trigger", options.class))

// The popup, the list and what they hold are the ones of `#ui/autocomplete`, each with a slot of its own.

/**
 * The box of options, with the layers that place it. Draw it whether the
 * combobox is open or not:
 * `ComboboxPopup(h, combobox).children(ComboboxEmpty(h, combobox).children("No results"), ComboboxList(h, combobox, { children }))`.
 * `class` goes on the box, and what is chained on the element inside it that
 * holds the content.
 */
export const ComboboxPopup = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  AutocompletePopup(h, combobox, options).attr("data-slot", "combobox-popup")

/**
 * One option, by its `value` in the combobox's `items`, with a tick while it
 * is selected: `ComboboxItem(h, combobox, { value: item.value }).children(item.label)`.
 * An `element` is for attributes of the option itself, as what is chained
 * reaches the label inside it.
 */
export const ComboboxItem = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> & { readonly value: string }
) =>
  h.div.class("wrap-anywhere col-start-2 min-w-0").forward((label) =>
    combobox
      .item({
        element: styled(
          options.element ?? h.div,
          "combobox-item",
          "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default grid-cols-[1rem_minmax(0,1fr)] items-center gap-2 rounded-sm py-1 ps-2 pe-4 text-base outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        ),
        value: options.value
      })
      .children(
        combobox
          .itemIndicator({ element: h.span.class("col-start-1"), value: options.value })
          ?.children(
            h.svg
              .attrs({
                "aria-hidden": "true",
                fill: "none",
                height: "24",
                stroke: "currentColor",
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
                "stroke-width": "2",
                viewBox: "0 0 24 24",
                width: "24",
                xmlns: "http://www.w3.org/2000/svg"
              })
              .children(h.path.attr("d", "M5.252 12.7 10.2 18.63 18.748 5.37"))
          ),
        label
      )
  )

/** The line between two groups. The last one in the list is hidden. */
export const ComboboxSeparator = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  AutocompleteSeparator(h, combobox, options).attr("data-slot", "combobox-separator")

/**
 * A run of options under a `ComboboxGroupLabel` with the same `group`. Draw
 * one for each of `combobox.groups`, with its `items`.
 */
export const ComboboxGroup = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly group: string }
) => AutocompleteGroup(h, combobox, options).attr("data-slot", "combobox-group")

export const ComboboxGroupLabel = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly group: string }
) => AutocompleteGroupLabel(h, combobox, options).attr("data-slot", "combobox-group-label")

/** The message for a text no option matches. It takes no room while there are options. */
export const ComboboxEmpty = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  AutocompleteEmpty(h, combobox, options).attr("data-slot", "combobox-empty")

/** A row of options, for a combobox with `grid`. Draw one for each of a group's `rows`. */
export const ComboboxRow = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.row(styled(h.div, "combobox-row", options.class))

/** The selected label, or several with commas between them, in a `<span>`. The combobox's `placeholder` while there is none. */
export const ComboboxValue = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts) => combobox.value(h.span)

/**
 * The scrolling list. Draw `combobox.items` in it, or `combobox.groups`: they
 * hold the options that match the text.
 * `ComboboxList(h, combobox, { children: combobox.items.map((item) => ComboboxItem(h, combobox, { value: item.value }).children(item.label)) })`.
 */
export const ComboboxList = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: AutocompleteListOptions<Msg, C> = {}
) => AutocompleteList(h, combobox, { ...options, element: styled(options.element ?? h.div, "combobox-list") })

/**
 * The button that clears the text and what is selected: chain an icon on it.
 * `undefined` while there is nothing to clear, unless `keepMounted`.
 * `ComboboxInput` draws one with `showClear`.
 */
export const ComboboxClear = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClearOptions<Msg> = {}) =>
  combobox.clear({
    element: styled(options.element ?? h.button, "combobox-clear", options.class),
    keepMounted: options.keepMounted
  })

/** A line for a message such as a result count. Screen readers announce it when it changes. */
export const ComboboxStatus = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  AutocompleteStatus(h, combobox, options).attr("data-slot", "combobox-status")

/**
 * The input's frame in a combobox with `multiple`: a chip for each selected
 * option, then the input. The popup is placed against it:
 * `ComboboxChips(h, combobox).children(combobox.selectedItems.map((item) => ComboboxChip(h, combobox, { value: item.value }).children(item.label)), ComboboxChipsInput(h, combobox))`.
 */
export const ComboboxChips = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & {
    /** What to draw before the chips, such as `SearchIcon(h)`. */
    readonly startAddon?: View.Content<Msg> | string | undefined
  } = {}
) =>
  // Both parts on one element: the popup is placed against the input group.
  combobox
    .chips(combobox.inputGroup(
      styled(
        h.div,
        "combobox-chips",
        "relative inline-flex min-h-9 w-full flex-wrap gap-1 rounded-lg border border-input bg-background not-dark:bg-clip-padding p-[calc(--spacing(1)-1px)] text-base shadow-xs/5 outline-none ring-ring/24 transition-shadow *:min-h-7 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-within:border-ring focus-within:ring-[3px] has-disabled:pointer-events-none has-data-[size=lg]:min-h-10 has-data-[size=sm]:min-h-8 has-aria-invalid:border-destructive/36 has-disabled:opacity-64 has-[:disabled,:focus-within,[aria-invalid]]:shadow-none focus-within:has-aria-invalid:border-destructive/64 focus-within:has-aria-invalid:ring-destructive/16 has-data-[size=lg]:*:min-h-8 has-data-[size=sm]:*:min-h-6 sm:min-h-8 sm:text-sm sm:has-data-[size=lg]:min-h-9 sm:has-data-[size=sm]:min-h-7 sm:*:min-h-6 sm:has-data-[size=lg]:*:min-h-7 sm:has-data-[size=sm]:*:min-h-5 dark:not-has-disabled:bg-input/32 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
        options.class
      )
    ))
    .children(
      options.startAddon !== undefined &&
        styled(
          h.div,
          "combobox-start-addon",
          "flex shrink-0 items-center ps-2 opacity-80 has-[~[data-size=sm],~*_[data-size=sm]]:has-[+[data-slot=combobox-chip]]:pe-1.5 has-[~[data-size=sm],~*_[data-size=sm]]:ps-1.5 has-[+[data-slot=combobox-chip]]:pe-2 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-ms-0.5 [&_svg]:-me-1.5"
        )
          .attr("aria-hidden", "true")
          .children(options.startAddon)
    )

/**
 * One selected option, with a button that removes it:
 * `ComboboxChip(h, combobox, { value: item.value }).attr("aria-label", item.label).children(item.label)`.
 * A `class` replaces its own classes.
 */
export const ComboboxChip = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & {
    readonly value: string
    readonly removeProps?: ButtonOptions<Msg> | undefined
  }
) =>
  combobox
    .chip({
      element: styled(
        h.div,
        "combobox-chip",
        options.class ??
          "flex items-center rounded-[calc(var(--radius-md)-1px)] bg-accent ps-2 font-medium text-accent-foreground text-sm outline-none sm:text-xs/(--text-xs--line-height) [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5"
      ),
      value: options.value
    })
    .forward((chip) => chip.children(ComboboxChipRemove(h, combobox, { ...options.removeProps, value: options.value })))

/** The button that takes a value out of the selection. `ComboboxChip` draws it. */
export const ComboboxChipRemove = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ButtonOptions<Msg> & { readonly value: string }
) =>
  combobox
    .chipRemove({
      element: styled(
        options.element ?? h.button,
        "combobox-chip-remove",
        options.class ??
          "h-full shrink-0 cursor-pointer px-1.5 opacity-80 hover:opacity-100 [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5"
      ),
      value: options.value
    })
    .children(XIcon(h))
