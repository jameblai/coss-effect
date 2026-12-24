import { type Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Combobox, InputElement } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronsUpDownIcon, XIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"
import { Input, type InputSize } from "#ui/input"
import { ScrollArea } from "#ui/scroll-area"

/** What a kit `Combobox`'s `view` closure receives. */
export type ComboboxParts = Component.Headless.Parts<typeof Combobox>

/**
 * Where this design places the options: under the input, lined up with its
 * start, 4px away. Spread it into the kit component's props:
 * `Combobox(h, { props: { ...comboboxDefaults, open, value, inputValue, items }, ... })`.
 * Another placement goes after it, as props too: `side`, `align`, and an offset
 * along either.
 *
 * `items` are plain `{ value, label }` objects, with a `group` for a grouped
 * list: map your own data to them, such as
 * `users.map((user) => ({ value: user.id, label: user.name }))`. In the view,
 * map over `combobox.items` or `combobox.groups`: they hold the options that
 * match the text. The `filter`, `locale` and `limit` props set which those
 * are, and the kit's `makeComboboxFilter` matches for a filter of your own,
 * whose result is the `filteredItems` prop.
 */
export const comboboxDefaults = { align: "start", sideOffset: 4 } as const

interface ClassOption {
  readonly class?: string | undefined
}

type ButtonBuilder<Msg> = ReturnType<Html.H<Msg>["button"]["attr"]>
type DivBuilder<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>

/** The options of `ComboboxTrigger`. */
export interface ComboboxTriggerOptions<Msg> extends ClassOption {
  /** The caller's `h.button`, to give it attributes such as an `aria-label`. `h.button` when left out. */
  readonly element?: ButtonBuilder<Msg> | undefined
}

/**
 * The button that shows the options. `ComboboxInput` draws one. On its own it
 * has no look: pass it to `Button`. With the `inputInPopup` prop, it is the
 * combobox itself, and shows the selected option:
 * `Button(h, { element: ComboboxTrigger(h, combobox), variant: "outline" }).children(ComboboxValue(h, combobox))`.
 *
 * Some containers' classes go by their direct children, such as an
 * `InputGroupAddon`'s and a `CardFooter`'s. Return the container itself from
 * the combobox's `view`, with no element of your own around the button and the popup:
 * `view: (combobox) => InputGroupAddon(h).children(Button(h, { element: ComboboxTrigger(h, combobox) }), ComboboxPopup(h, combobox).children(...))`.
 * With `inputInPopup` and a `name`, the kit puts the button in a boxless span
 * with the inputs that submit the value, so such a container doesn't see it as
 * its child: there, leave `name` out and draw a hidden input of your own.
 */
export const ComboboxTrigger = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ComboboxTriggerOptions<Msg> = {}
) => combobox.trigger(styled(options.element ?? h.button, "combobox-trigger", options.class))

/** The options of `ComboboxClear`. */
export interface ComboboxClearOptions<Msg> extends ClassOption {
  /** The caller's `h.button`, to give it attributes such as an `aria-label`. `h.button` when left out. */
  readonly element?: ButtonBuilder<Msg> | undefined
  /** Keeps the button drawn while there is nothing to clear. */
  readonly keepMounted?: boolean | undefined
}

/**
 * The button that clears the text and what is selected: chain an icon on it.
 * `undefined` while nothing is selected. `ComboboxInput` draws one with `showClear`.
 */
export const ComboboxClear = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ComboboxClearOptions<Msg> = {}
) =>
  combobox.clear({
    element: styled(options.element ?? h.button, "combobox-clear", options.class),
    keepMounted: options.keepMounted
  })

const inputButton = (size: InputSize): string =>
  cn(
    "absolute top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-transparent opacity-80 outline-none transition-opacity pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:opacity-100 has-[+[data-slot=combobox-clear]]:hidden sm:size-7 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    size === "sm" ? "end-0" : "end-0.5"
  )

/** The options of `ComboboxInput`. */
export interface ComboboxInputOptions<Msg, R = never> {
  /** `"sm"`, `"default"` or `"lg"`, or a number for the native `size` attribute. */
  readonly size?: InputSize | undefined
  /** Draws a button inside the input that shows the options. On unless `false`. */
  readonly showTrigger?: boolean | undefined
  /** Draws a button inside the input that clears it, once something is selected. It takes the place of the trigger. */
  readonly showClear?: boolean | undefined
  /** What to draw inside the start of the input, such as `SearchIcon(h)`. */
  readonly startAddon?: View.Content<Msg> | string | undefined
  /** Options for the trigger. A `class` replaces the button's own classes. */
  readonly triggerProps?: ComboboxTriggerOptions<Msg> | undefined
  /** Options for the clear button. A `class` replaces the button's own classes. */
  readonly clearProps?: ComboboxClearOptions<Msg> | undefined
  /** Classes for the frame around the input. */
  readonly class?: string | undefined
  /** The caller's `h.input`, to stack a part on it: `element: field.control(h.input)`. */
  readonly element?: InputElement<Msg, R> | undefined
}

/**
 * The text input, in its frame, with the buttons and the addon inside it.
 * Chain the native attributes on the result, which is the `<input>`:
 * `ComboboxInput(h, combobox).attrs({ placeholder: "Select a fruit", "aria-label": "Fruit" })`.
 * For chips, use `ComboboxChipsInput` in a `ComboboxChips`.
 */
export const ComboboxInput = <Msg, R = never>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ComboboxInputOptions<Msg, R> = {}
) => {
  const size = options.size ?? "default"
  const hasAddon = Boolean(options.startAddon)
  return Input(h, {
    element: combobox.input(
      (options.element ?? h.input as InputElement<Msg, R>).attr("data-slot", "combobox-input")
    ),
    size,
    // A named or a required input is in a boxless span, with the inputs that submit the value: hence `**:` for it, and
    // the radius it takes from its parent.
    class: cn(
      "has-disabled:opacity-100",
      "*:rounded-[inherit]",
      hasAddon &&
        "data-[size=sm]:**:data-[slot=combobox-input]:ps-[calc(--spacing(7.5)-1px)] **:data-[slot=combobox-input]:ps-[calc(--spacing(8.5)-1px)] sm:data-[size=sm]:**:data-[slot=combobox-input]:ps-[calc(--spacing(7)-1px)] sm:**:data-[slot=combobox-input]:ps-[calc(--spacing(8)-1px)]",
      size === "sm"
        ? "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:**:data-[slot=combobox-input]:pe-6.5"
        : "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:**:data-[slot=combobox-input]:pe-7",
      options.class
    )
  }).forward((input) =>
    // A plain element, not the kit's input group: without one, the popup is placed against the input itself.
    h.div
      .class("relative not-has-[>*.w-full]:w-fit w-full text-foreground has-disabled:opacity-64")
      .attr("data-slot", "combobox-input-group")
      .children(
        hasAddon &&
          h.div
            .class(cn(
              "pointer-events-none absolute inset-y-0 start-px z-10 flex items-center ps-[calc(--spacing(3)-1px)] opacity-80 has-[+[data-size=sm]]:ps-[calc(--spacing(2.5)-1px)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:-mx-0.5",
              // A small one takes the room of the other sizes while the options show.
              "has-[~*_[data-popup-open]]:ps-[calc(--spacing(3)-1px)]!"
            ))
            .attrs({ "aria-hidden": "true", "data-slot": "combobox-start-addon" })
            .children(options.startAddon),
        input,
        options.showTrigger !== false &&
          ComboboxTrigger(h, combobox, {
            ...options.triggerProps,
            class: options.triggerProps?.class ?? inputButton(size)
          }).children(
            combobox.icon(h.span.attr("data-slot", "combobox-icon")).children(ChevronsUpDownIcon(h))
          ),
        options.showClear === true &&
          ComboboxClear(h, combobox, {
            ...options.clearProps,
            class: options.clearProps?.class ?? inputButton(size)
          })?.children(XIcon(h))
      )
  )
}

/** The options of `ComboboxChipsInput`. */
export interface ComboboxChipsInputOptions<Msg, R = never> extends ClassOption {
  /** `"sm"`, `"default"` or `"lg"`, which sizes the whole `ComboboxChips`, or a number for the native `size` attribute. */
  readonly size?: InputSize | undefined
  /** The caller's `h.input`, to stack a part on it: `element: field.control(h.input)`. */
  readonly element?: InputElement<Msg, R> | undefined
}

/** The text input after the chips, as the last child of a `ComboboxChips`. */
export const ComboboxChipsInput = <Msg, R = never>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ComboboxChipsInputOptions<Msg, R> = {}
) => {
  const size = options.size ?? "default"
  return combobox.input(
    styled(
      options.element ?? h.input as InputElement<Msg, R>,
      "combobox-chips-input",
      "min-w-12 flex-1 text-base text-foreground outline-none sm:text-sm [[data-slot=combobox-chip]+&]:ps-0.5",
      size === "sm" ? "ps-1.5" : "ps-2",
      // A named or a required input is in a boxless span, with the inputs that submit the value: the span has the
      // height that `ComboboxChips` gives its children, and follows the chip.
      "min-h-[inherit] [[data-slot=combobox-chip]+*>&]:ps-0.5",
      // After a chip, it takes the room it has without one while the options show.
      size === "sm" ? "data-popup-open:ps-1.5!" : "data-popup-open:ps-2!",
      options.class
    )
      .attrs({
        "data-size": typeof size === "string" ? size : undefined,
        size: typeof size === "number" ? String(size) : undefined
      })
  )
}

/**
 * The box of options, with the layers that place it. Chain its content:
 * `ComboboxPopup(h, combobox).children(ComboboxEmpty(h, combobox).children("No results"), ComboboxList(h, combobox, { children }))`.
 * `class` goes on the box, and what is chained goes on the element inside it
 * that holds the content. It stays in the page while closed, hidden. Where it
 * shows is the combobox's own props: see `comboboxDefaults`.
 */
export const ComboboxPopup = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox
    .popup(
      h.div
        .class("flex max-h-[min(var(--available-height),23rem)] flex-1 flex-col text-foreground")
        .attr("data-slot", "combobox-popup")
    )
    .forward((popup) =>
      combobox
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

const ItemCheck = <Msg>(h: Html.H<Msg>) =>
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

/**
 * One option, by the `value` it has in the combobox's `items`, with a check
 * mark while it is selected:
 * `ComboboxItem(h, combobox, { value: item.value }).children(item.label)`.
 */
export const ComboboxItem = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly value: string }
) =>
  combobox
    .item({
      element: h.div
        .class(cn(
          "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default grid-cols-[1rem_minmax(0,1fr)] items-center gap-2 rounded-sm py-1 ps-2 pe-4 text-base outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        ))
        .attr("data-slot", "combobox-item"),
      value: options.value
    })
    // What the caller chains lands on the item, and its children beside the check mark.
    .forward((node) => {
      const item = View.build(node, [])
      const layout = h.div.children(
        combobox
          .itemIndicator({ element: h.span.class("col-start-1"), value: options.value })
          ?.children(ItemCheck(h)),
        h.div.class("wrap-anywhere col-start-2 min-w-0").children(item.children)
      )
      return { ...item, children: View.build(layout, []).children }
    })

/** The line between two groups. */
export const ComboboxSeparator = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.separator(
    h.div
      .class(cn("mx-2 my-1 h-px bg-border last:hidden", options.class))
      .attr("data-slot", "combobox-separator")
  )

/**
 * A run of options under a `ComboboxGroupLabel`. `group` is the `group` of
 * the items inside. Draw one for each of `combobox.groups`, with its `items`
 * as `ComboboxItem`s.
 */
export const ComboboxGroup = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly group: string }
) =>
  combobox.group({
    element: h.div
      .class(cn("[[role=group]+&]:mt-1.5", options.class))
      .attr("data-slot", "combobox-group"),
    group: options.group
  })

/** The name above a group's options. `group` is the same as the `ComboboxGroup`'s around it. */
export const ComboboxGroupLabel = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly group: string }
) =>
  combobox.groupLabel({
    element: h.div
      .class(cn("px-2 py-1.5 font-medium text-muted-foreground text-xs", options.class))
      .attr("data-slot", "combobox-group-label"),
    group: options.group
  })

/** The message for a text no option matches. It takes no room while there are options. */
export const ComboboxEmpty = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.empty(
    h.div
      .class(cn("not-empty:p-2 text-center text-base text-muted-foreground sm:text-sm", options.class))
      .attr("data-slot", "combobox-empty")
  )

/** A row of options, for a combobox with `grid`. Draw one for each of a group's `rows`. */
export const ComboboxRow = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.row(styled(h.div, "combobox-row", options.class))

/**
 * The selected option's label, or the labels of several with commas between
 * them, in a `<span>`. While nothing is selected, it shows the kit
 * `Combobox`'s `placeholder` prop. For chips, draw `combobox.selectedItems`
 * instead.
 */
export const ComboboxValue = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts) => combobox.value(h.span)

/** The options of `ComboboxList`. */
export interface ComboboxListOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** The caller's `h.div` for the list itself, to give it attributes. `h.div` when left out. */
  readonly element?: DivBuilder<Msg> | undefined
  /** The options. */
  readonly children?: C | undefined
}

/**
 * The scrolling list of options. Draw `combobox.items`, the ones that match the text:
 * `ComboboxList(h, combobox, { children: combobox.items.map((item) => ComboboxItem(h, combobox, { value: item.value }).children(item.label)) })`.
 */
export const ComboboxList = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ComboboxListOptions<Msg, C> = {}
) => {
  const list = combobox
    .list(
      styled(
        options.element ?? h.div,
        "combobox-list",
        "not-empty:scroll-py-1 not-empty:px-1 not-empty:py-1 in-data-has-overflow-y:pe-3",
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
export const ComboboxStatus = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.status(
    h.div
      .class(cn("px-3 py-2 font-medium text-muted-foreground text-xs empty:m-0 empty:p-0", options.class))
      .attr("data-slot", "combobox-status")
  )

/** The options of `ComboboxChips`. */
export interface ComboboxChipsOptions<Msg> extends ClassOption {
  /** What to draw before the chips, such as `SearchIcon(h)`. */
  readonly startAddon?: View.Content<Msg> | string | undefined
}

/**
 * The input's frame in a combobox with `multiple`, holding a chip for each
 * selected option and the input. The popup is placed against it:
 * `ComboboxChips(h, combobox).children(combobox.selectedItems.map((item) => ComboboxChip(h, combobox, { value: item.value }).children(item.label)), ComboboxChipsInput(h, combobox))`.
 */
export const ComboboxChips = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ComboboxChipsOptions<Msg> = {}
) =>
  // Both parts on one element: the popup is placed against the input group.
  combobox
    .inputGroup(combobox.chips(
      h.div
        .class(cn(
          "relative inline-flex min-h-9 w-full flex-wrap gap-1 rounded-lg border border-input bg-background not-dark:bg-clip-padding p-[calc(--spacing(1)-1px)] text-base shadow-xs/5 outline-none ring-ring/24 transition-shadow *:min-h-7 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-within:border-ring focus-within:ring-[3px] has-disabled:pointer-events-none has-data-[size=lg]:min-h-10 has-data-[size=sm]:min-h-8 has-aria-invalid:border-destructive/36 has-disabled:opacity-64 has-[:disabled,:focus-within,[aria-invalid]]:shadow-none focus-within:has-aria-invalid:border-destructive/64 focus-within:has-aria-invalid:ring-destructive/16 has-data-[size=lg]:*:min-h-8 has-data-[size=sm]:*:min-h-6 sm:min-h-8 sm:text-sm sm:has-data-[size=lg]:min-h-9 sm:has-data-[size=sm]:min-h-7 sm:*:min-h-6 sm:has-data-[size=lg]:*:min-h-7 sm:has-data-[size=sm]:*:min-h-5 dark:not-has-disabled:bg-input/32 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
          options.class
        ))
        .attr("data-slot", "combobox-chips")
    ))
    .children(
      Boolean(options.startAddon) &&
        h.div
          .class(
            "flex shrink-0 items-center ps-2 opacity-80 has-[~[data-size=sm],~*_[data-size=sm]]:has-[+[data-slot=combobox-chip]]:pe-1.5 has-[~[data-size=sm],~*_[data-size=sm]]:ps-1.5 has-[+[data-slot=combobox-chip]]:pe-2 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-ms-0.5 [&_svg]:-me-1.5"
          )
          .attrs({ "aria-hidden": "true", "data-slot": "combobox-start-addon" })
          .children(options.startAddon)
    )

/** The options of `ComboboxChipRemove`. */
export interface ComboboxChipRemoveOptions<Msg> extends ClassOption {
  /** The caller's `h.button`, to give it attributes such as an `aria-label`. `h.button` when left out. */
  readonly element?: ButtonBuilder<Msg> | undefined
}

/** The button that takes a value out of the selection. `ComboboxChip` draws it. A `class` replaces its own classes. */
export const ComboboxChipRemove = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ComboboxChipRemoveOptions<Msg> & { readonly value: string }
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
    /** Options for the remove button. */
    readonly removeProps?: ComboboxChipRemoveOptions<Msg> | undefined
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
