import { type Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { type Combobox, type ComboboxFilter, type InputElement, menuFilter } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronsUpDownIcon, XIcon } from "#lib/icons"
import { OpenFromLabel } from "#lib/open-from-label"
import { popupInBodyStyle } from "#lib/popup"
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
 * are, and `comboboxFilter` helps a filter of your own.
 */
export const comboboxDefaults = { align: "start", side: "bottom", sideOffset: 4 } as const

/** The options of `ComboboxFilter`. */
export interface ComboboxFilterOptions extends Intl.CollatorOptions {
  /** The language to compare in, such as `"fr"`. The browser's when left out. */
  readonly locale?: string | undefined
  /** The label of the selected option. While the text is still that label, `contains` matches every option. */
  readonly value?: string | null | undefined
  /** Set for a combobox with `multiple`, where `value` has no effect. */
  readonly multiple?: boolean | undefined
}

/**
 * The matching a combobox does, for a filter of your own: `contains`,
 * `startsWith` and `endsWith` of a text and a query. It ignores case, accents
 * and punctuation unless the `Intl.Collator` options say otherwise. Pass
 * what it keeps as the `filteredItems` prop:
 * `filteredItems: items.filter((item) => comboboxFilter({ value: selected?.label }).contains(item.label, model.text))`.
 */
export const comboboxFilter = (options: ComboboxFilterOptions = {}): ComboboxFilter => {
  const { multiple, value, ...collator } = options
  const filter = menuFilter(collator)
  if (multiple === true || value === undefined || value === null || value === "") return filter
  return {
    ...filter,
    contains: (text, query) =>
      (value.length === query.length && filter.contains(value, query)) || filter.contains(text, query)
  }
}

interface ClassOption {
  readonly class?: string | undefined
}

type ButtonBuilder<Msg> = ReturnType<Html.H<Msg>["button"]["attr"]>
type DivBuilder<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>

/**
 * The kit draws a named or required input in a boxless span, next to the
 * hidden inputs that submit the value. The design's selectors go by siblings
 * and children, so the input is taken out of the span, which goes after
 * everything else. The hidden inputs stay in the span: they are keyed by
 * value, as the chips beside it are.
 */
const splitFormBox = <Msg, R>(
  node: View.Node<Msg, R>
): readonly [input: View.Node<Msg, R>, formBox?: View.Node<Msg, R>] => {
  if (node._tag !== "Element" || node.tag !== "span" || node.attrs["style"] !== "display:contents") return [node]
  const [input, ...hidden] = node.children
  return input === undefined ? [node] : [input, { ...node, children: hidden }]
}

/**
 * An empty, invisible element before the input while the options show. The
 * design tells an addon or a chip right before the input from one with
 * something between them, and spaces an open combobox by it.
 */
const openMark = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts) => {
  const popup = combobox.popup(h.div).elementAttrs
  const surrounded = popup["role"] !== "dialog" || popup["aria-modal"] === "true"
  return combobox.open && !combobox.inline && surrounded &&
    h.span.key("open-mark").attrs({
      "aria-hidden": "true",
      style:
        "clip-path:inset(50%);overflow:hidden;white-space:nowrap;border:0;padding:0;width:1px;height:1px;margin:-1px;position:absolute"
    })
}

/** Drops what the kit says of an input that isn't true of this one: a popup it has none of, an option it can't pick. */
const inputState = <Msg, R>(combobox: ComboboxParts, input: InputElement<Msg, R>): InputElement<Msg, R> => {
  const own = input.elementAttrs
  return input.attrs({
    "aria-activedescendant": combobox.disabled ? undefined : own["aria-activedescendant"],
    "data-popup-side": combobox.inline ? undefined : own["data-popup-side"],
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
 * In a field, with `inputInPopup`, a click on the `FieldLabel` shows the options, once
 * the kit's `Field` and `Combobox` have the same `id` and the trigger is the field's:
 * `ComboboxTrigger(h, combobox, { element: field.member(h.button) })`. It uses the one
 * `onMount` an element takes: with a mount of your own on the button, the label only focuses it.
 *
 * Some containers' classes go by their direct children, such as an
 * `InputGroupAddon`'s and a `CardFooter`'s. Return the container itself from
 * the combobox's `view`, with no element of your own around the button and the popup:
 * `view: (combobox) => InputGroupAddon(h).children(Button(h, { element: ComboboxTrigger(h, combobox) }), ComboboxPopup(h, combobox)?.children(...))`.
 */
export const ComboboxTrigger = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ComboboxTriggerOptions<Msg> = {}
) => {
  const trigger = combobox.trigger(
    styled(options.element ?? h.button, "combobox-trigger", options.class)
      .forward((node) => {
        const button = node.attr("data-required", undefined)
        // Next to an input outside the popup, a field's label points at the input, and only focuses it.
        const isCombobox = button.elementAttrs["role"] === "combobox"
        return isCombobox && button.mount === undefined ? button.onMount(OpenFromLabel()) : button
      })
  )
  // A part is one element, so there is nothing around the button to put the hidden inputs in, and in a span
  // around it, they would keep it from its container's child and sibling classes. They go at the button's end.
  const [, formBox] = splitFormBox(View.build(trigger, []))
  const formInputs = formBox?._tag === "Element" ? formBox.children : []
  return trigger
    // Among the content, so that a look which rebuilds it, such as `SelectButton`, keeps them.
    .children(formInputs)
    .forward((node) => {
      const [button] = splitFormBox(View.build(node, []))
      if (button._tag !== "Element") return node
      const rest = button.children.filter((child) => !formInputs.includes(child))
      return rest.length === button.children.length ? button : { ...button, children: [...rest, ...formInputs] }
    })
}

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
      (options.element ?? h.input as InputElement<Msg, R>)
        .attr("data-slot", "combobox-input")
        .forward((node) => inputState(combobox, node))
    ),
    // `Input` writes the disabled state itself.
    props: { disabled: combobox.disabled },
    size,
    class: cn(
      "has-disabled:opacity-100",
      hasAddon &&
        "data-[size=sm]:*:data-[slot=combobox-input]:ps-[calc(--spacing(7.5)-1px)] *:data-[slot=combobox-input]:ps-[calc(--spacing(8.5)-1px)] sm:data-[size=sm]:*:data-[slot=combobox-input]:ps-[calc(--spacing(7)-1px)] sm:*:data-[slot=combobox-input]:ps-[calc(--spacing(8)-1px)]",
      size === "sm"
        ? "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:*:data-[slot=combobox-input]:pe-6.5"
        : "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:*:data-[slot=combobox-input]:pe-7",
      options.class
    )
  }).forward((node) => {
    const frame = View.build(node, [])
    const parts = frame.children.map(splitFormBox)
    const field = fieldStateOf(parts[0]?.[0])
    return combobox
      .inputGroup(
        h.div
          .class("relative not-has-[>*.w-full]:w-fit w-full text-foreground has-disabled:opacity-64")
          .attr("data-slot", "combobox-input-group")
          .attrs(field.frame)
          // The kit places the popup against what carries this. Without it, that is the input itself.
          .forward((group) => group.attr("data-combobox-group", undefined))
          .forward((group) => combobox.inline ? group.attr("data-popup-side", undefined) : group)
      )
      .children(
        hasAddon &&
          h.div
            .class(
              "pointer-events-none absolute inset-y-0 start-px z-10 flex items-center ps-[calc(--spacing(3)-1px)] opacity-80 has-[+[data-size=sm]]:ps-[calc(--spacing(2.5)-1px)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:-mx-0.5"
            )
            .attrs({ "aria-hidden": "true", "data-slot": "combobox-start-addon" })
            .children(options.startAddon),
        openMark(h, combobox),
        // Keyed, so the input keeps its focus as the elements around it come and go.
        { ...frame, children: parts.map(([input]) => input), elementKey: "input" },
        options.showTrigger !== false &&
          ComboboxTrigger(h, combobox, {
            ...options.triggerProps,
            class: options.triggerProps?.class ?? inputButton(size)
          })
            .attrs({
              ...field.frame,
              "aria-describedby": field.describedBy,
              "aria-invalid": field.invalid ? "true" : undefined
            })
            .children(
              combobox
                .icon(
                  h.span
                    .attr("data-slot", "combobox-icon")
                    .forward((icon) => icon.attr("data-popup-open", undefined))
                )
                .children(ChevronsUpDownIcon(h))
            ),
        options.showClear === true &&
          ComboboxClear(h, combobox, {
            ...options.clearProps,
            class: options.clearProps?.class ?? inputButton(size)
          })?.children(XIcon(h)),
        parts.map(([, formBox]) => formBox)
      )
  })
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
      options.class
    )
      .attrs({
        "data-size": typeof size === "string" ? size : undefined,
        size: typeof size === "number" ? String(size) : undefined
      })
      .forward((node) => node.attr("data-required", undefined))
  )
}

/** The options of `ComboboxPopup`. */
export interface ComboboxPopupOptions<Msg> extends ClassOption {
  /** The caller's `h.div` for the popup itself. `h.div` when left out. */
  readonly element?: DivBuilder<Msg> | undefined
  /** `keepMounted: true` keeps the popup in the page, hidden, while the combobox is closed. */
  readonly portalProps?: { readonly keepMounted?: boolean | undefined } | undefined
}

/**
 * The box of options, with the layers that place it. Chain its content:
 * `ComboboxPopup(h, combobox)?.children(ComboboxEmpty(h, combobox).children("No results"), ComboboxList(h, combobox, { children }))`.
 * `undefined` while the combobox is closed. `class` goes on the box, and what
 * is chained goes on the element inside it that holds the content. Where it
 * shows is the combobox's own props: see `comboboxDefaults`.
 */
export const ComboboxPopup = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ComboboxPopupOptions<Msg> = {}
) => {
  if (!combobox.mounted && options.portalProps?.keepMounted !== true) return undefined
  return combobox
    .popup(
      styled(
        options.element ?? h.div,
        "combobox-popup",
        "flex max-h-[min(var(--available-height),23rem)] flex-1 flex-col text-foreground"
      ).forward((popup) =>
        popup.attr("aria-modal", popup.elementAttrs["aria-modal"] === "true" ? "true" : undefined)
      )
    )
    .forward((popup) =>
      combobox
        .positioner(
          h.div
            .class("z-50 select-none")
            .attrs({ "data-slot": "combobox-positioner", hidden: combobox.mounted ? undefined : "" })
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
          .itemIndicator({ element: h.span.class("col-start-1").attr("data-selected", ""), value: options.value })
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
      // A list may only hold options and groups, so the line is drawn for the eye alone.
      .forward((separator) => separator.attrs({ role: "presentation", "aria-orientation": undefined }))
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
 * them, as plain text with no element around it. `placeholder` shows while
 * nothing is selected. For chips, draw `combobox.selectedItems` instead.
 */
export const ComboboxValue = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: { readonly placeholder?: string | undefined } = {}
) =>
  View.build(
    combobox.value(
      combobox.placeholder && options.placeholder !== undefined ? h.span.children(options.placeholder) : h.span
    ),
    []
  ).children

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
  // The input of a list drawn without a popup names the highlighted option on the list too.
  const highlighted = combobox.inline && !combobox.disabled ? combobox.input(h.input).elementAttrs["aria-activedescendant"] : undefined
  const list = combobox
    .list(
      styled(
        options.element ?? h.div,
        "combobox-list",
        "not-empty:scroll-py-1 not-empty:px-1 not-empty:py-1 in-data-has-overflow-y:pe-3",
        options.class
      )
    )
    .attr("aria-activedescendant", highlighted)
    .children(options.children ?? [])
  return ScrollArea(h, {
    // The list's own id: it tells the lists of several comboboxes in one view apart.
    key: list.elementAttrs["id"],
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
  combobox
    .chips(
      h.div
        .class(cn(
          "relative inline-flex min-h-9 w-full flex-wrap gap-1 rounded-lg border border-input bg-background not-dark:bg-clip-padding p-[calc(--spacing(1)-1px)] text-base shadow-xs/5 outline-none ring-ring/24 transition-shadow *:min-h-7 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-within:border-ring focus-within:ring-[3px] has-disabled:pointer-events-none has-data-[size=lg]:min-h-10 has-data-[size=sm]:min-h-8 has-aria-invalid:border-destructive/36 has-disabled:opacity-64 has-[:disabled,:focus-within,[aria-invalid]]:shadow-none focus-within:has-aria-invalid:border-destructive/64 focus-within:has-aria-invalid:ring-destructive/16 has-data-[size=lg]:*:min-h-8 has-data-[size=sm]:*:min-h-6 sm:min-h-8 sm:text-sm sm:has-data-[size=lg]:min-h-9 sm:has-data-[size=sm]:min-h-7 sm:*:min-h-6 sm:has-data-[size=lg]:*:min-h-7 sm:has-data-[size=sm]:*:min-h-5 dark:not-has-disabled:bg-input/32 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:not-focus-within:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
          options.class
        ))
        .attr("data-slot", "combobox-chips")
        // Without an input group, the kit would place the popup against the input alone.
        .forward((chips) =>
          chips.attrs({
            "data-combobox-group": chips.elementAttrs["data-combobox-chips"],
            role: combobox.selectedItems.length > 0 ? "toolbar" : undefined
          })
        )
    )
    .children(
      Boolean(options.startAddon) &&
        h.div
          .class(
            "flex shrink-0 items-center ps-2 opacity-80 has-[~[data-size=sm]]:has-[+[data-slot=combobox-chip]]:pe-1.5 has-[~[data-size=sm]]:ps-1.5 has-[+[data-slot=combobox-chip]]:pe-2 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-ms-0.5 [&_svg]:-me-1.5"
          )
          .attrs({ "aria-hidden": "true", "data-slot": "combobox-start-addon" })
          .children(options.startAddon)
    )
    .forward((node) => {
      const chips = View.build(node, [])
      const parts = chips.children.map(splitFormBox)
      return {
        ...chips,
        children: View.children<Msg>([
          parts.flatMap<View.Children<Msg, never>[number]>(([child]) =>
            child._tag === "Element" && child.attrs["data-slot"] === "combobox-chips-input"
              // Keyed, so the input keeps its focus as the elements around it come and go.
              ? [openMark(h, combobox), { ...child, elementKey: child.elementKey ?? "chips-input" }]
              : [child]
          ),
          parts.map(([, formBox]) => formBox)
        ])
      }
    })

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
      ).forward((button) => button.attr("aria-disabled", combobox.disabled || combobox.readOnly ? "true" : "false")),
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
      ).attrs({
        "aria-disabled": combobox.disabled ? "true" : undefined,
        "aria-readonly": combobox.readOnly ? "true" : undefined
      }),
      value: options.value
    })
    .forward((chip) => chip.children(ComboboxChipRemove(h, combobox, { ...options.removeProps, value: options.value })))
