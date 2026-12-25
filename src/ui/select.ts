import { cn } from "#lib/cn"
import { type ClassOption, type ElementOf, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { ChevronDownIcon, ChevronsUpDownIcon, ChevronUpIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"
import type { Component } from "effect/ui"
import { Html } from "effect/ui/html"
import type { Select } from "effect/ui/kit"

/** What a `Select`'s `view` closure receives. */
export type SelectParts = Component.Headless.Parts<typeof Select>

/**
 * The placement of this design, for the select's `props`:
 * `Select(h, { props: { ...selectDefaults, open, value, items }, ... })`. It
 * counts where the popup stands next to the trigger instead of over it: with
 * `alignItemWithTrigger: false`, or when it doesn't fit.
 */
export const selectDefaults = { align: "start", sideOffset: 4 } as const

const triggerBase =
  "relative inline-flex min-h-9 w-full min-w-36 select-none items-center justify-between gap-2 rounded-lg border border-input bg-background not-dark:bg-clip-padding px-[calc(--spacing(3)-1px)] text-left text-base text-foreground shadow-xs/5 outline-none ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-data-disabled:not-focus-visible:not-aria-invalid:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 focus-visible:border-ring focus-visible:ring-[3px] aria-invalid:border-destructive/36 focus-visible:aria-invalid:border-destructive/64 focus-visible:aria-invalid:ring-destructive/16 data-disabled:pointer-events-none data-disabled:opacity-64 sm:min-h-8 sm:text-sm dark:bg-input/32 dark:aria-invalid:ring-destructive/24 dark:not-data-disabled:not-focus-visible:not-aria-invalid:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 [[data-disabled],:focus-visible,[aria-invalid],[data-pressed]]:shadow-none"

const triggerSizes = {
  default: "",
  lg: "min-h-10 sm:min-h-9",
  sm: "min-h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:min-h-7"
} as const

export type SelectTriggerSize = keyof typeof triggerSizes

interface TriggerVariantOptions extends ClassOption {
  readonly size?: SelectTriggerSize | undefined
}

/** The trigger's classes, for an element that should look like one. A `class` is added to them and replaces none. */
export const selectTriggerVariants = (options: TriggerVariantOptions = {}): string =>
  Html.classNames(triggerBase, triggerSizes[options.size ?? "default"], options.class)

/** The classes of the trigger's chevrons. */
export const selectTriggerIconClassName = "-me-1 size-4.5 opacity-80 sm:size-4"

/**
 * A button that looks like a select's trigger, for another popup:
 * `SelectButton(h, { element: MenuTrigger(h, menu) }).children("Options")`.
 * Its attributes and handlers go on the `element`, as what is chained reaches
 * the label inside it.
 */
export const SelectButton = <Msg>(
  h: Html.H<Msg>,
  options: TriggerVariantOptions & ElementOption<ElementOf<Msg, "button">> = {}
) =>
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

/**
 * The button that opens the popup, with its chevrons:
 * `SelectTrigger(h, select).children(SelectValue(h, select))`. Name it with a
 * `SelectLabel`, in a field too, or with an `aria-label`. In a field, pass
 * `element: field.member(h.button)`.
 *
 * In a container that styles its children, such as a `Group`, call `Select`
 * around the container and return the container from its `view`. Leave `name`
 * out there, as it puts the trigger in a span, and draw a hidden input outside.
 */
export const SelectTrigger = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: TriggerVariantOptions & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  select
    .trigger(
      styled(
        elementOr(options.element, h.button),
        "select-trigger",
        // The popup over the trigger measures it: see `SelectPopup`.
        "data-popup-open:[anchor-name:--select-trigger]",
        selectTriggerVariants(options)
      )
    )
    .forward((trigger: ElementOf<Msg, "button">) =>
      trigger.children(
        select
          .icon(styled(h.span, "select-icon"))
          .children(ChevronsUpDownIcon(h, { class: selectTriggerIconClassName }))
      )
    )

/**
 * The selected label inside the trigger, or the select's `placeholder`. Chain
 * children to draw the value yourself: `SelectValue(h, select).children(icon, label)`.
 */
export const SelectValue = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select.value(
    styled(h.span, "select-value", "flex-1 truncate data-placeholder:text-muted-foreground", options.class)
  )

/**
 * The list of options:
 * `SelectPopup(h, select).children(SelectItem(h, select, { value: "a" }).children("A"))`.
 * Draw it whether the select is open or not. An `element` is for attributes of
 * the box around the list, as `class` and what is chained reach the list.
 */
export const SelectPopup = <Msg>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> = {}
) =>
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
        // Without a `data-slot`: it stays beside the trigger, where a group's selectors would count it as a control.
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
                  element: styled(
                    h.div,
                    "select-scroll-up-arrow",
                    "top-0 z-50 flex h-6 w-full cursor-default items-center justify-center before:pointer-events-none before:absolute before:inset-x-px before:top-px before:h-[200%] before:rounded-t-[calc(var(--radius-lg)-1px)] before:bg-linear-to-b before:from-50% before:from-popover"
                  )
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
                  element: styled(
                    h.div,
                    "select-scroll-down-arrow",
                    "bottom-0 z-50 flex h-6 w-full cursor-default items-center justify-center before:pointer-events-none before:absolute before:inset-x-px before:bottom-px before:h-[200%] before:rounded-b-[calc(var(--radius-lg)-1px)] before:bg-linear-to-t before:from-50% before:from-popover"
                  )
                })
                ?.children(ChevronDownIcon(h, { class: "relative size-4.5 sm:size-4" }))
            )
        )
    )

/**
 * One option, with a tick while it is selected:
 * `SelectItem(h, select, { value: "next" }).children("Next.js")`. An
 * `element` is for attributes of the option itself, as what is chained reaches
 * the label inside it.
 */
export const SelectItem = <Msg>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> & {
    /** The option's `value` in the select's `items`, which also say whether it is `disabled`. */
    readonly value: string
  }
) =>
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

export const SelectSeparator = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select.separator(styled(h.div, "select-separator", "mx-2 my-1 h-px bg-border", options.class))

/** A group of options. Give its `SelectGroupLabel` the same `group`, a name of its own in this select. */
export const SelectGroup = <Msg>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: ClassOption & { readonly group: string }
) => select.group({ element: styled(h.div, "select-group", options.class), group: options.group })

/** The text above the trigger, which it names. A click on it focuses the trigger. */
export const SelectLabel = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select.label(
    styled(
      h.div,
      "select-label",
      "not-in-data-[slot=field]:mb-2 inline-flex cursor-default items-center gap-2 font-medium text-base/4.5 text-foreground sm:text-sm/4",
      options.class
    )
  )

/** The small heading of a `SelectGroup`. A `class` replaces its look instead of adding to it. */
export const SelectGroupLabel = <Msg>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: ClassOption & { readonly group: string }
) =>
  select.groupLabel({
    element: styled(
      h.div,
      "select-group-label",
      options.class ?? "px-2 py-1.5 font-medium text-muted-foreground text-xs"
    ),
    group: options.group
  })

export { SelectPopup as SelectContent }
