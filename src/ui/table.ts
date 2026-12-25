import { type ClassOption, type ElementOf, type ElementOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

// A popup opened from a cell stands inside the table, and may hold a table of its own. A default table in a card one is
// `in-[[data-variant=card]_[data-variant=default]]`: the parts' card classes leave it out, their default ones take it in.

export type TableVariant = "default" | "card"

/**
 * A data table in a box that scrolls sideways when it is too wide:
 * `Table(h).children(TableHeader(h).children(...), TableBody(h).children(...))`.
 * `"card"` draws the body as a raised card, for a table inside a frame. What is
 * chained reaches the `<table>`, and `element` is the box around it.
 *
 * For a popup opened from a cell, call the kit component around the `TableCell`
 * and return the cell from its `view`.
 */
export const Table = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<ElementOf<Msg, Html.ContainerTag>> & {
    readonly variant?: TableVariant | undefined
  } = {}
) =>
  styled(
    h.table,
    "table",
    "w-full caption-bottom in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:border-separate in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:border-spacing-0 text-sm",
    options.class
  ).forward((table) =>
    styled(options.element ?? h.div, "table-container", "relative w-full overflow-x-auto")
      .attr("data-variant", options.variant ?? "default")
      .children(table)
  )

export const TableHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.thead, "table-header", "[&>tr]:border-b", options.class)

export const TableBody = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.tbody,
    "table-body",
    "relative in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:rounded-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:shadow-xs/5 before:pointer-events-none before:absolute before:inset-px not-in-data-[variant=card]:before:hidden in-[[data-variant=card]_[data-variant=default]]:before:hidden before:rounded-[calc(var(--radius-xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/8%)] [&>tr:last-child]:border-0 in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:border-0 in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:*:[td]:border-b in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:*:[td]:bg-card in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:first:*:[td]:first:rounded-ss-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:*:[td]:first:border-s in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:first:*:[td]:border-t in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:last:*:[td]:last:rounded-ee-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:*:[td]:last:border-e in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:first:*:[td]:last:rounded-se-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:last:*:[td]:first:rounded-es-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:hover:*:[td]:bg-[color-mix(in_srgb,var(--card),var(--color-black)_2%)] in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:data-[state=selected]:*:[td]:bg-[color-mix(in_srgb,var(--card),var(--color-black)_4%)] dark:in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:data-[state=selected]:*:[td]:bg-[color-mix(in_srgb,var(--card),var(--color-white)_4%)] dark:in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:hover:*:[td]:bg-[color-mix(in_srgb,var(--card),var(--color-white)_2%)]",
    options.class
  )

/** The last rows, for totals. */
export const TableFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.tfoot,
    "table-footer",
    "border-t in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:border-none bg-transparent not-in-data-[variant=card]:bg-[color-mix(in_srgb,var(--card),var(--color-black)_2%)] in-[[data-variant=card]_[data-variant=default]]:bg-[color-mix(in_srgb,var(--card),var(--color-black)_2%)] font-medium dark:not-in-data-[variant=card]:bg-[color-mix(in_srgb,var(--card),var(--color-white)_2%)] dark:in-[[data-variant=card]_[data-variant=default]]:bg-[color-mix(in_srgb,var(--card),var(--color-white)_2%)] [&>tr]:last:border-b-0",
    options.class
  )

/** A row. Tint a selected one with `.attr("data-state", "selected")`. */
export const TableRow = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.tr,
    "table-row",
    "relative border-b not-in-data-[variant=card]:hover:bg-[color-mix(in_srgb,var(--background),var(--color-black)_2%)] in-[[data-variant=card]_[data-variant=default]]:hover:bg-[color-mix(in_srgb,var(--background),var(--color-black)_2%)] not-in-data-[variant=card]:data-[state=selected]:bg-[color-mix(in_srgb,var(--background),var(--color-black)_4%)] in-[[data-variant=card]_[data-variant=default]]:data-[state=selected]:bg-[color-mix(in_srgb,var(--background),var(--color-black)_4%)] dark:not-in-data-[variant=card]:data-[state=selected]:bg-[color-mix(in_srgb,var(--background),var(--color-white)_4%)] dark:in-[[data-variant=card]_[data-variant=default]]:data-[state=selected]:bg-[color-mix(in_srgb,var(--background),var(--color-white)_4%)] dark:not-in-data-[variant=card]:hover:bg-[color-mix(in_srgb,var(--background),var(--color-white)_2%)] dark:in-[[data-variant=card]_[data-variant=default]]:hover:bg-[color-mix(in_srgb,var(--background),var(--color-white)_2%)]",
    options.class
  )

// A cell with a checkbox is as narrow as the checkbox. One in a popup opened from the cell doesn't count, unless the cell
// has a checkbox of its own.
const checkboxColumn = "has-[>[role=checkbox]]:w-px last:has-[>[role=checkbox]]:ps-0 first:has-[>[role=checkbox]]:pe-0"

/** A column's heading. */
export const TableHead = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.th,
    "table-head",
    "h-10 whitespace-nowrap px-2.5 text-left align-middle font-medium text-muted-foreground leading-none has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:w-px last:has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:ps-0 first:has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:pe-0",
    checkboxColumn,
    options.class
  )

export const TableCell = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.td,
    "table-cell",
    "whitespace-nowrap bg-clip-padding p-2.5 [:where([data-slot=table-footer]>*)>&]:py-3.5 align-middle leading-none in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:first:ps-[calc(--spacing(2.5)-1px)] in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:last:pe-[calc(--spacing(2.5)-1px)] has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:w-px last:has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:ps-0 first:has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:pe-0",
    checkboxColumn,
    options.class
  )

/** What the table shows, in small text under it. */
export const TableCaption = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.caption,
    "table-caption",
    "in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:my-4 mt-4 text-muted-foreground text-sm",
    options.class
  )
