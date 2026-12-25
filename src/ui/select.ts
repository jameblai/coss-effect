import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ButtonElement, Select } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronDownIcon, ChevronsUpDownIcon, ChevronUpIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"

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

/** The options of `SelectButton`. */
export interface SelectButtonOptions<Msg, R = never> extends SelectTriggerVariantOptions {
  /** The caller's `h.button`, for its handlers and attributes, or a kit trigger to give the look to. */
  readonly element?: ButtonElement<Msg, R> | undefined
}

/**
 * A button that looks like a select's trigger, for the trigger of another
 * popup, such as a combobox or a menu. What is chained on it reaches the
 * label inside: the button's own attributes and handlers go on `element`.
 * `SelectButton(h, { element: MenuTrigger(h, menu) }).children("Options")`,
 * `SelectButton(h, { element: h.button.on("click", Message.PressedOptions()) }).children("Options")`.
 */
export const SelectButton = <Msg, R = never>(h: Html.H<Msg>, options: SelectButtonOptions<Msg, R> = {}) =>
  h.span
    .class("flex-1 truncate in-data-placeholder:text-muted-foreground/72")
    .forward((label) =>
      styled(
        options.element ?? h.button.attr("type", "button"),
        "select-button",
        selectTriggerVariants({ size: options.size }),
        "min-w-0",
        options.class
      ).children(label, ChevronsUpDownIcon(h, { class: selectTriggerIconClassName }))
    )

/** The options of `SelectTrigger`. */
export interface SelectTriggerOptions<Msg> extends SelectTriggerVariantOptions {
  /** The caller's `h.button`, to stack another part on the trigger: `element: field.member(h.button)`. */
  readonly element?: ReturnType<Html.H<Msg>["button"]["attr"]> | undefined
}

/**
 * The button that opens the popup, with its chevrons. Put a `SelectValue`
 * inside, and an `aria-label` on it when there is no `SelectLabel`:
 * `SelectTrigger(h, select).attr("aria-label", "Theme").children(SelectValue(h, select))`.
 *
 * In a field, a `SelectLabel` names the trigger, and a click on it focuses it:
 *
 * ```ts
 * Field(h, {
 *   view: (field) =>
 *     Select(h, {
 *       props: { ...selectDefaults, items, open, value },
 *       onEmit,
 *       view: (select) =>
 *         field.focusWithin(FieldRoot(h, field)).children(
 *           SelectLabel(h, select).children("Framework"),
 *           SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
 *           SelectPopup(h, select).children(items.map(({ label, value }) => SelectItem(h, select, { value }).children(label)))
 *         )
 *     })
 * })
 * ```
 *
 * In a container that styles its direct children, such as a `Group` or a
 * `CardFooter`, call the kit's `Select` around the container and return the
 * container from its view, as above, instead of a `<div>` around the trigger
 * and the popup. With a `name`, the kit puts the trigger in a boxless span
 * with the inputs that submit the value, so such a container doesn't see the
 * trigger as its child: there, leave `name` out and draw an
 * `h.input.attrs({ type: "hidden", name, value })` of your own outside it.
 */
export const SelectTrigger = <Msg>(h: Html.H<Msg>, select: SelectParts, options: SelectTriggerOptions<Msg> = {}) =>
  select
    .trigger(
      styled(
        options.element ?? h.button,
        "select-trigger",
        // The popup over the trigger measures it: see `SelectPopup`.
        "data-popup-open:[anchor-name:--select-trigger]",
        selectTriggerVariants({ size: options.size }),
        options.class
      )
    )
    .forward((trigger) =>
      trigger.children(
        select
          .icon(h.span.attr("data-slot", "select-icon"))
          .children(ChevronsUpDownIcon(h, { class: selectTriggerIconClassName }))
      )
    )

/**
 * The selected label inside the trigger, or the select's `placeholder` prop
 * while nothing is selected. Chain children to draw the value yourself:
 * `SelectValue(h, select).children(icon, label)`.
 */
export const SelectValue = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select.value(
    styled(h.span, "select-value", "flex-1 truncate data-placeholder:text-muted-foreground", options.class)
  )

/** The options of `SelectPopup`. */
export interface SelectPopupOptions<Msg> extends ClassOption {
  /**
   * The caller's `h.div` for the popup itself, to give it attributes: what
   * `.children(...)` and `class` reach is the list inside it.
   */
  readonly element?: DivElement<Msg> | undefined
}

/**
 * The list of options, with the popup around it, its scroll arrows and the
 * layer that places them. Chain the options:
 * `SelectPopup(h, select).children(SelectItem(h, select, { value: "a" }).children("A"))`.
 * Draw it whether the select is open or not: the kit hides it while it is closed.
 *
 * Where it shows is the select's own props: `alignItemWithTrigger` (`true`),
 * `side` (`"bottom"`), `alignOffset`, and `align` and `sideOffset`, which
 * `selectDefaults` holds for this design. The positioner has no `data-slot`,
 * as it stays in the page beside its trigger, and containers such as a `Group`
 * select on the ones of their children.
 */
export const SelectPopup = <Msg>(h: Html.H<Msg>, select: SelectParts, options: SelectPopupOptions<Msg> = {}) =>
  select
    .list(
      styled(
        h.div,
        "select-list",
        "max-h-(--available-height) overflow-y-auto p-1",
        // The scroll arrows stand in for the scrollbar. They don't show for touch, which keeps its own.
        select.openMethod !== "touch" && "[scrollbar-width:none]",
        options.class
      )
    )
    .forward((list) =>
      select
        .positioner(
          h.div.class(cn(
            popupInBody,
            "z-50 select-none",
            // Over the trigger, the vertical margin is the gap the kit keeps to the viewport's edges.
            "overflow-visible bg-transparent data-[side=none]:my-2.5",
            // The kit lines the popup up before it writes `--anchor-width`, and the options then widen it to 20px more
            // than the trigger. This is that width from the start, the popup's border and padding included, so the
            // popup keeps its place right to left and at the page's edges. It stops at the 5px the kit keeps on each
            // side of the page, or a popup as wide as a small screen would run off it.
            "data-[side=none]:min-w-[min(100vw-10px,anchor-size(--select-trigger_width)+1.75rem+2px)]"
          ))
        )
        .children(
          select
            .popup(
              styled(
                options.element ?? h.div,
                "select-popup",
                "origin-(--transform-origin) text-foreground outline-none"
              )
            )
            .children(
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

/** The options of `SelectItem`. */
export interface SelectItemOptions<Msg> extends ClassOption {
  /** One of the values in the select's `items`, which also say whether it is `disabled`. */
  readonly value: string
  /**
   * The caller's `h.div` for the option itself, to give it attributes: what
   * `.children(...)` reaches is the label inside it.
   */
  readonly element?: DivElement<Msg> | undefined
}

/**
 * One option, with a tick while it is selected. An item whose value is `""`
 * stands for no value, as "None" does:
 * `SelectItem(h, select, { value: "next" }).children("Next.js")`.
 */
export const SelectItem = <Msg>(h: Html.H<Msg>, select: SelectParts, options: SelectItemOptions<Msg>) =>
  select.itemText(h.div.class("wrap-anywhere col-start-2 min-w-0")).forward((text) =>
    select
      .item({
        element: styled(
          options.element ?? h.div,
          "select-item",
          "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default grid-cols-[1rem_minmax(0,1fr)] items-center gap-2 rounded-sm py-1 ps-2 pe-4 text-base outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        ),
        value: options.value
      })
      .children(
        select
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
        text
      )
  )

/** A thin rule between options or groups. */
export const SelectSeparator = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select.separator(styled(h.div, "select-separator", "mx-2 my-1 h-px bg-border", options.class))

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
  select.group({ element: styled(h.div, "select-group", options.class), group: options.group })

/** The text above the trigger. It names the trigger, and a click on it focuses the trigger. */
export const SelectLabel = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select.label(
    styled(
      h.div,
      "select-label",
      "not-in-data-[slot=field]:mb-2 inline-flex cursor-default items-center gap-2 font-medium text-base/4.5 text-foreground sm:text-sm/4",
      options.class
    )
  )

/** The name of a `SelectGroup`. A `class` replaces its look instead of adding to it. */
export const SelectGroupLabel = <Msg>(h: Html.H<Msg>, select: SelectParts, options: SelectGroupOptions) =>
  select.groupLabel({
    element: styled(
      h.div,
      "select-group-label",
      options.class ?? "px-2 py-1.5 font-medium text-muted-foreground text-xs"
    ),
    group: options.group
  })

export { SelectPopup as SelectContent }
