import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

// A popup opened from a cell stands inside the table, and may hold a table of its own. A default table in a card one is
// `in-[[data-variant=card]_[data-variant=default]]`: the parts' card classes leave it out, their default ones take it in.

export type TableVariant = "default" | "card"

export interface TableOptions<Msg> extends ClassOption {
  /** `"card"` draws the body as a raised card with rounded corners, for a table inside a frame. */
  readonly variant?: TableVariant | undefined
  /** The caller's element for the scroll container around the table, such as `h.section`. `h.div` when left out. */
  readonly element?: (Styleable & View.BuilderRef<Msg>) | undefined
}

/**
 * A data table in a container that scrolls sideways when it is too wide.
 * Both render from the result, which is the `<table>`: chain its rows on it,
 * `Table(h).children(TableHeader(h).children(...), TableBody(h).children(...))`.
 *
 * A popup opened from a cell goes in the cell: call the kit component around
 * the `TableCell` and return the cell from its view, with the trigger and the
 * popup as its children. A table in that popup keeps its own `variant`.
 */
export const Table = <Msg>(h: Html.H<Msg>, options: TableOptions<Msg> = {}) => {
  // Whatever its tag, the container only takes an attribute and the table.
  const element = (options.element ?? h.div) as Html.H<Msg>["div"]
  const container = styled(element, "table-container", "relative w-full overflow-x-auto")
    .attr("data-variant", options.variant ?? "default")
  return h.table
    .class(cn(
      "w-full caption-bottom in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:border-separate in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:border-spacing-0 text-sm",
      options.class
    ))
    .attr("data-slot", "table")
    .forward((table) => container.children(table))
}

/** The `<thead>`: `TableHeader(h).children(TableRow(h).children(TableHead(h).children("Name")))`. */
export const TableHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.thead.class(cn("[&>tr]:border-b", options.class)).attr("data-slot", "table-header")

/** The `<tbody>`: `TableBody(h).children(TableRow(h).children(TableCell(h).children("Ada")))`. */
export const TableBody = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tbody
    .class(cn(
      "relative in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:rounded-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:shadow-xs/5 before:pointer-events-none before:absolute before:inset-px not-in-data-[variant=card]:before:hidden in-[[data-variant=card]_[data-variant=default]]:before:hidden before:rounded-[calc(var(--radius-xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/8%)] [&>tr:last-child]:border-0 in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:border-0 in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:*:[td]:border-b in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:*:[td]:bg-card in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:first:*:[td]:first:rounded-ss-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:*:[td]:first:border-s in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:first:*:[td]:border-t in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:last:*:[td]:last:rounded-ee-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:*:[td]:last:border-e in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:first:*:[td]:last:rounded-se-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:last:*:[td]:first:rounded-es-xl in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:hover:*:[td]:bg-[color-mix(in_srgb,var(--card),var(--color-black)_2%)] in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:data-[state=selected]:*:[td]:bg-[color-mix(in_srgb,var(--card),var(--color-black)_4%)] dark:in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:data-[state=selected]:*:[td]:bg-[color-mix(in_srgb,var(--card),var(--color-white)_4%)] dark:in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:*:[tr]:hover:*:[td]:bg-[color-mix(in_srgb,var(--card),var(--color-white)_2%)]",
      options.class
    ))
    .attr("data-slot", "table-body")

/** The `<tfoot>`, for totals. Chain `TableRow`s on it. */
export const TableFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tfoot
    .class(cn(
      "border-t in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:border-none bg-transparent not-in-data-[variant=card]:bg-[color-mix(in_srgb,var(--card),var(--color-black)_2%)] in-[[data-variant=card]_[data-variant=default]]:bg-[color-mix(in_srgb,var(--card),var(--color-black)_2%)] font-medium dark:not-in-data-[variant=card]:bg-[color-mix(in_srgb,var(--card),var(--color-white)_2%)] dark:in-[[data-variant=card]_[data-variant=default]]:bg-[color-mix(in_srgb,var(--card),var(--color-white)_2%)] [&>tr]:last:border-b-0",
      options.class
    ))
    .attr("data-slot", "table-footer")

/** A row. Mark a selected one with `.attr("data-state", "selected")` to tint it. */
export const TableRow = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tr
    .class(cn(
      "relative border-b not-in-data-[variant=card]:hover:bg-[color-mix(in_srgb,var(--background),var(--color-black)_2%)] in-[[data-variant=card]_[data-variant=default]]:hover:bg-[color-mix(in_srgb,var(--background),var(--color-black)_2%)] not-in-data-[variant=card]:data-[state=selected]:bg-[color-mix(in_srgb,var(--background),var(--color-black)_4%)] in-[[data-variant=card]_[data-variant=default]]:data-[state=selected]:bg-[color-mix(in_srgb,var(--background),var(--color-black)_4%)] dark:not-in-data-[variant=card]:data-[state=selected]:bg-[color-mix(in_srgb,var(--background),var(--color-white)_4%)] dark:in-[[data-variant=card]_[data-variant=default]]:data-[state=selected]:bg-[color-mix(in_srgb,var(--background),var(--color-white)_4%)] dark:not-in-data-[variant=card]:hover:bg-[color-mix(in_srgb,var(--background),var(--color-white)_2%)] dark:in-[[data-variant=card]_[data-variant=default]]:hover:bg-[color-mix(in_srgb,var(--background),var(--color-white)_2%)]",
      options.class
    ))
    .attr("data-slot", "table-row")

/** A column's heading. One that holds a checkbox is as narrow as the checkbox. A checkbox in a popup opened from it doesn't count. */
export const TableHead = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.th
    .class(cn(
      "h-10 whitespace-nowrap px-2.5 text-left align-middle font-medium text-muted-foreground leading-none has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:w-px last:has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:ps-0 first:has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:pe-0",
      "has-[>[role=checkbox]]:w-px last:has-[>[role=checkbox]]:ps-0 first:has-[>[role=checkbox]]:pe-0",
      options.class
    ))
    .attr("data-slot", "table-head")

/** A cell. One that holds a checkbox is as narrow as the checkbox. A checkbox in a popup opened from it doesn't count. */
export const TableCell = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.td
    .class(cn(
      "whitespace-nowrap bg-clip-padding p-2.5 [:where([data-slot=table-footer]>*)>&]:py-3.5 align-middle leading-none in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:first:ps-[calc(--spacing(2.5)-1px)] in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:last:pe-[calc(--spacing(2.5)-1px)] has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:w-px last:has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:ps-0 first:has-[[role=checkbox]]:not-has-[[popover]_[role=checkbox]]:pe-0",
      "has-[>[role=checkbox]]:w-px last:has-[>[role=checkbox]]:ps-0 first:has-[>[role=checkbox]]:pe-0",
      options.class
    ))
    .attr("data-slot", "table-cell")

/** What the table shows, in small text under it: `TableCaption(h).children("Recent invoices")`. */
export const TableCaption = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.caption
    .class(
      cn(
        "in-data-[variant=card]:not-in-[[data-variant=card]_[data-variant=default]]:my-4 mt-4 text-muted-foreground text-sm",
        options.class
      )
    )
    .attr("data-slot", "table-caption")
