import { Effect, Schema } from "effect"
import { Component, Mount, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ButtonElement, Select } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronDownIcon, ChevronsUpDownIcon, ChevronUpIcon } from "#lib/icons"
import { OpenFromLabel } from "#lib/open-from-label"
import { popupInBodyStyle } from "#lib/popup"

/** What a kit `Select`'s `view` closure receives. */
export type SelectParts = Component.Headless.Parts<typeof Select>

interface ClassOption {
  readonly class?: string | undefined
}

type DivElement<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>

/**
 * This design's placement, to spread into the select's `props`:
 * `Select(h, { props: { ...selectDefaults, open, value, items }, ... })`.
 * It counts where the popup sits next to the trigger instead of over it:
 * with `alignItemWithTrigger: false`, or when it doesn't fit.
 */
export const selectDefaults = { align: "start", sideOffset: 4 } as const

const triggerBase =
  "relative inline-flex min-h-9 w-full min-w-36 select-none items-center justify-between gap-2 rounded-lg border border-input bg-background not-dark:bg-clip-padding px-[calc(--spacing(3)-1px)] text-left text-base text-foreground shadow-xs/5 outline-none ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-data-disabled:not-focus-visible:not-aria-invalid:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 focus-visible:border-ring focus-visible:ring-[3px] aria-invalid:border-destructive/36 focus-visible:aria-invalid:border-destructive/64 focus-visible:aria-invalid:ring-destructive/16 data-disabled:pointer-events-none data-disabled:opacity-64 sm:min-h-8 sm:text-sm dark:bg-input/32 dark:aria-invalid:ring-destructive/24 dark:not-data-disabled:not-focus-visible:not-aria-invalid:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 [[data-disabled],:focus-visible,[aria-invalid],[data-pressed]]:shadow-none"

const triggerSizes = {
  default: "",
  lg: "min-h-10 sm:min-h-9",
  sm: "min-h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:min-h-7"
} as const

/** The heights of a trigger: `"default"`, `"sm"` and `"lg"`. */
export type SelectTriggerSize = keyof typeof triggerSizes

/** The options of `selectTriggerVariants`. `SelectTrigger` and `SelectButton` take them too. */
export interface SelectTriggerVariantOptions extends ClassOption {
  /** `"default"` when left out. */
  readonly size?: SelectTriggerSize | undefined
}

/** The trigger's classes, for an element that should look like one: `h.a.class(selectTriggerVariants({ size: "sm" }))`. */
export const selectTriggerVariants = (options: SelectTriggerVariantOptions = {}): string =>
  cn(triggerBase, triggerSizes[options.size ?? "default"], options.class)

/** The classes of the trigger's chevrons. */
export const selectTriggerIconClassName = "-me-1 size-4.5 opacity-80 sm:size-4"

// A copy of a built element whose first `tag` holds `children`: a kit part may have wrapped it.
const withChildrenIn = <Msg, R>(
  element: View.Element<Msg, R>,
  tag: string,
  children: ReadonlyArray<View.Node<Msg, R>>
): View.Element<Msg, R> => {
  if (element.tag === tag) return { ...element, children }
  let found = false
  return {
    ...element,
    children: element.children.map((child) => {
      if (found || child._tag !== "Element" || child.tag !== tag) return child
      found = true
      return { ...child, children }
    })
  }
}

// The inputs that submit the value of a kit trigger with a `name` are among its children, as `ComboboxTrigger` has them.
const isHiddenInput = (node: View.Node<unknown, unknown>): boolean =>
  node._tag === "Element" && node.tag === "input" &&
  (node.attrs["type"] === "hidden" || node.attrs["aria-hidden"] === "true")

/** The options of `SelectButton`. */
export interface SelectButtonOptions<Msg, R = never> extends SelectTriggerVariantOptions {
  /** The caller's `h.button`, to give the look to a kit trigger: `SelectButton(h, { element: menu.trigger(h.button) })`. */
  readonly element?: ButtonElement<Msg, R> | undefined
}

/**
 * A button that looks like a select's trigger, for the trigger of another
 * popup, such as a combobox or a menu. Chain its label:
 * `SelectButton(h, { element: menu.trigger(h.button) }).children("Options")`.
 */
export const SelectButton = <Msg, R = never>(
  h: Html.H<Msg>,
  options: SelectButtonOptions<Msg, R> = {}
): ButtonElement<Msg, R> => {
  const element: ButtonElement<Msg, R> = options.element ?? h.button.attr("type", "button")
  return element.forward((node) => {
    const content = node.content ?? []
    return withChildrenIn(
      View.build(
        node
          // The classes already on `element` act as the button's own `class`.
          .attr("class", cn(selectTriggerVariants({ size: options.size }), "min-w-0", options.class, node.elementAttrs["class"]))
          .attr("data-slot", node.elementAttrs["data-slot"] ?? "select-button"),
        []
      ),
      "button",
      View.children<Msg>([
        h.span
          .class("flex-1 truncate in-data-placeholder:text-muted-foreground/72")
          .children(content.filter((child) => !isHiddenInput(child))),
        ChevronsUpDownIcon(h, { class: selectTriggerIconClassName }),
        content.filter(isHiddenInput)
      ])
    )
  })
}

/** The options of `SelectTrigger`. */
export interface SelectTriggerOptions<Msg> extends SelectTriggerVariantOptions {
  /** The caller's `h.button`, to stack another part on the trigger: `element: field.member(h.button)`. */
  readonly element?: ReturnType<Html.H<Msg>["button"]["attr"]> | undefined
}

// The kit wraps the trigger of a select with a `name`, `form`, `required` or `autoComplete` in a boxless span
// with the inputs that submit the value. A part is one element, so the inputs go inside the button instead:
// in a span around it they would keep it from its container's child and sibling classes.
const withInputsInside = <Msg, R>(node: View.Element<Msg, R>): View.Element<Msg, R> => {
  if (node.tag === "button") return node
  const [trigger, ...inputs] = node.children
  return trigger?._tag === "Element" ? { ...trigger, children: [...trigger.children, ...inputs] } : node
}

/**
 * The button that opens the popup, with its chevrons. Put a `SelectValue`
 * inside, and an `aria-label` on it when there is no `SelectLabel`:
 * `SelectTrigger(h, select).attr("aria-label", "Theme").children(SelectValue(h, select))`.
 *
 * In a field, a `FieldLabel` names the trigger, and a click on it opens the
 * select, once the kit's `Field` and `Select` have the same `id`:
 *
 * ```ts
 * Field(h, {
 *   props: { id: "framework" },
 *   view: (field) =>
 *     Select(h, {
 *       props: { ...selectDefaults, id: "framework", items, open, value },
 *       onEmit,
 *       view: (select) =>
 *         field.focusWithin(FieldRoot(h, field)).children(
 *           FieldLabel(h, field).children("Framework"),
 *           SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
 *           SelectPopup(h, select)?.children(items.map(({ label, value }) => SelectItem(h, select, { value }).children(label)))
 *         )
 *     })
 * })
 * ```
 *
 * A container that styles its direct children, such as a `Group`, a `Field` or
 * a `CardFooter`, has to hold the trigger itself, with no `<div>` around the
 * trigger and the popup. Call the kit's `Select` around the container and
 * return the container from its view, as above. The inputs that submit the
 * value of a select with a `name` are inside the button.
 */
export const SelectTrigger = <Msg>(h: Html.H<Msg>, select: SelectParts, options: SelectTriggerOptions<Msg> = {}) =>
  select
    .trigger(
      styled(
        options.element ?? h.button,
        "select-trigger",
        selectTriggerVariants({ size: options.size }),
        options.class
      ).attr("tabindex", select.disabled ? "-1" : undefined)
    )
    .forward((node) =>
      withInputsInside(
        View.build(node, [
          select
            .icon(h.span.attr("data-slot", "select-icon").onMount(OpenFromLabel()))
            .children(ChevronsUpDownIcon(h, { class: selectTriggerIconClassName }))
        ])
      )
    )

/** The options of `SelectValue`. */
export interface SelectValueOptions extends ClassOption {
  /** The text while nothing is selected. The select's own `placeholder` prop does the same. */
  readonly placeholder?: string | undefined
}

/**
 * The selected label inside the trigger. Chain children to draw the value
 * yourself: `SelectValue(h, select).children(icon, label)`.
 */
export const SelectValue = <Msg>(h: Html.H<Msg>, select: SelectParts, options: SelectValueOptions = {}) =>
  select
    .value(
      h.span
        .class(cn("flex-1 truncate data-placeholder:text-muted-foreground", options.class))
        .attr("data-slot", "select-value")
    )
    .forward((node) =>
      select.placeholder && options.placeholder !== undefined && (node.content ?? []).length === 0
        ? node.children(options.placeholder)
        : node
    )

/** The options of `SelectPopup`. */
export interface SelectPopupOptions<Msg> extends ClassOption {
  /**
   * The caller's `h.div` for the popup itself, to give it attributes: what
   * `.children(...)` and `class` reach is the list inside it.
   */
  readonly element?: DivElement<Msg> | undefined
}

// The popup is at least as wide as the trigger, through `--anchor-width`. The kit lines the popup up with the
// trigger before it writes that variable, and right to left the width it had then decides where it starts.
const WidenBeforeAligning = Mount.make(
  "SelectPopup.widenBeforeAligning",
  { args: { triggerId: Schema.String } },
  (positioner: HTMLElement, { triggerId }) =>
    Effect.sync(() => {
      const root = positioner.getRootNode() as Document | ShadowRoot
      const trigger = root.getElementById(triggerId)?.getBoundingClientRect()
      if (trigger !== undefined) {
        // Rounded to device pixels as the kit does, so its own write changes nothing.
        const ratio = window.devicePixelRatio || 1
        const width = (Math.round(trigger.right * ratio) - Math.round(trigger.left * ratio)) / ratio
        positioner.style.setProperty("--anchor-width", `${width}px`)
      }
      return Component.noop
    })
)

/**
 * The list of options, with the popup around it, its scroll arrows and the
 * layer that places them. `undefined` while the select is closed, so chain
 * with `?.`:
 * `SelectPopup(h, select)?.children(SelectItem(h, select, { value: "a" }).children("A"))`.
 * Where it shows is the select's own props: `alignItemWithTrigger` (`true`),
 * `side` (`"bottom"`), `alignOffset`, and `align` and `sideOffset`, which
 * `selectDefaults` holds for this design.
 */
export const SelectPopup = <Msg>(h: Html.H<Msg>, select: SelectParts, options: SelectPopupOptions<Msg> = {}) => {
  if (!select.mounted) return undefined
  // The gap an aligned popup keeps to the viewport's edges, which a reset of all margins would take away.
  const margin = select.alignedWithTrigger ? { marginTop: "10px", marginBottom: "10px" } : {}
  const triggerId = select.trigger(h.button).elementAttrs["id"] ?? ""
  const positioner = select.positioner(
    h.div
      .class("z-50 select-none")
      .attr("data-slot", "select-positioner")
      .style({
        ...popupInBodyStyle,
        userSelect: "none",
        // Undoes the browser's own look for a popover.
        background: "transparent",
        color: "inherit",
        overflow: "visible",
        ...margin
      })
      .onMount(WidenBeforeAligning({ triggerId }))
  )
  const popup = select.popup(
    styled(
      options.element ?? h.div,
      "select-popup",
      "origin-(--transform-origin) text-foreground outline-none"
    )
  )
  return select
    .list(
      h.div
        .class(cn("max-h-(--available-height) overflow-y-auto p-1", options.class))
        .attr("data-slot", "select-list")
        // The scroll arrows stand in for the scrollbar. They don't show for touch, which keeps its own.
        .style(select.openMethod === "touch" ? {} : { scrollbarWidth: "none" })
    )
    .forward((list) =>
      positioner.children(
        popup.children(
          select
            .scrollUpArrow({
              element: h.div
                .class(
                  "top-0 z-50 flex h-6 w-full cursor-default items-center justify-center before:pointer-events-none before:absolute before:inset-x-px before:top-px before:h-[200%] before:rounded-t-[calc(var(--radius-lg)-1px)] before:bg-linear-to-b before:from-50% before:from-popover"
                )
                .attr("data-slot", "select-scroll-up-arrow")
            })
            ?.children(ChevronUpIcon(h, { class: "relative size-4.5 sm:size-4" })),
          h.div
            // Keeps the list, and where it is scrolled to, when an arrow comes or goes next to it.
            .key("list")
            .class(
              "relative h-full min-w-(--anchor-width) rounded-lg border bg-popover not-dark:bg-clip-padding shadow-lg/5 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]"
            )
            .children(list),
          select
            .scrollDownArrow({
              element: h.div
                .class(
                  "bottom-0 z-50 flex h-6 w-full cursor-default items-center justify-center before:pointer-events-none before:absolute before:inset-x-px before:bottom-px before:h-[200%] before:rounded-b-[calc(var(--radius-lg)-1px)] before:bg-linear-to-t before:from-50% before:from-popover"
                )
                .attr("data-slot", "select-scroll-down-arrow")
            })
            ?.children(ChevronDownIcon(h, { class: "relative size-4.5 sm:size-4" }))
        )
      )
    )
}

/**
 * One option, with a tick while it is selected. Its `value` has to be in the
 * select's `items`, which also says whether it is `disabled`. An item whose
 * value is `""` stands for no value, as "None" does:
 * `SelectItem(h, select, { value: "next" }).children("Next.js")`.
 */
export const SelectItem = <Msg>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: ClassOption & { readonly value: string }
) =>
  select
    .item({
      element: h.div
        .class(cn(
          "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default grid-cols-[1rem_minmax(0,1fr)] items-center gap-2 rounded-sm py-1 ps-2 pe-4 text-base outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        ))
        .attr("data-slot", "select-item"),
      value: options.value
    })
    .forward((node) =>
      withChildrenIn(
        View.build(node, []),
        "div",
        View.children<Msg>([
          select
            .itemIndicator({ element: h.span.class("col-start-1").attr("data-selected", ""), value: options.value })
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
          select.itemText(h.div.class("wrap-anywhere col-start-2 min-w-0")).children(node.content ?? [])
        ])
      )
    )

/** A thin rule between options or groups. */
export const SelectSeparator = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select
    .separator(h.div.class(cn("mx-2 my-1 h-px bg-border", options.class)).attr("data-slot", "select-separator"))
    // A listbox holds options and groups only, so the rule is left out for screen readers.
    .attrs({ "aria-orientation": undefined, role: "presentation" })

/** The options of `SelectGroup` and `SelectGroupLabel`. */
export interface SelectGroupOptions extends ClassOption {
  /** Any name that tells the select's groups apart. The group and its label share it. */
  readonly group: string
}

/**
 * Options that belong together, under the `SelectGroupLabel` with the same `group`:
 * `SelectGroup(h, select, { group: "eu" }).children(SelectGroupLabel(h, select, { group: "eu" }).children("Europe"), ...)`.
 */
export const SelectGroup = <Msg>(h: Html.H<Msg>, select: SelectParts, options: SelectGroupOptions) =>
  select.group({
    element: h.div.attrs({ class: options.class || undefined, "data-slot": "select-group" }),
    group: options.group
  })

/** The text above the trigger. It names the trigger, and a click on it focuses the trigger. */
export const SelectLabel = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select.label(
    h.div
      .class(cn(
        "not-in-data-[slot=field]:mb-2 inline-flex cursor-default items-center gap-2 font-medium text-base/4.5 text-foreground sm:text-sm/4",
        options.class
      ))
      .attr("data-slot", "select-label")
  )

/** The name of a `SelectGroup`. A `class` replaces its look instead of adding to it. */
export const SelectGroupLabel = <Msg>(h: Html.H<Msg>, select: SelectParts, options: SelectGroupOptions) =>
  select.groupLabel({
    element: h.div
      .class(options.class ?? "px-2 py-1.5 font-medium text-muted-foreground text-xs")
      .attr("data-slot", "select-group-label"),
    group: options.group
  })

export { SelectPopup as SelectContent }
