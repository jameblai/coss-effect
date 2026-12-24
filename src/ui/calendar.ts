import { DateTime } from "effect"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Calendar, RangeCalendar } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronLeftIcon, ChevronRightIcon } from "#lib/icons"

/**
 * What the `view` closure of a kit `Calendar`, `RangeCalendar` or `DatePicker`
 * receives. `anchor` is there for a range alone.
 */
export type CalendarParts =
  & Pick<
    Component.Headless.Parts<typeof Calendar>,
    "root" | "previous" | "next" | "weekday" | "weekdays" | "dayNumber" | "months"
  >
  & Partial<Pick<Component.Headless.Parts<typeof RangeCalendar>, "anchor">>

/** One shown month of `calendar.months`: its first day `month`, `title`, `weeks` and parts. */
export type CalendarMonth = CalendarParts["months"][number]

/** Classes added to each part of the calendar. */
export interface CalendarClassNames {
  /** Around the navigation and every month. */
  readonly months?: string | undefined
  readonly nav?: string | undefined
  readonly button_previous?: string | undefined
  readonly button_next?: string | undefined
  /** Around one month's caption and grid. */
  readonly month?: string | undefined
  readonly month_caption?: string | undefined
  /** The title of the month. */
  readonly caption_label?: string | undefined
  /** The row that holds what the `caption` option draws. */
  readonly dropdowns?: string | undefined
  readonly weekday?: string | undefined
  /** The `<td>` around a day. It selects on its day: `has-data-range-start:bg-accent`. */
  readonly day?: string | undefined
  /**
   * The `<button>` of a day, with the kit's attributes on it: `data-selected`,
   * `data-today`, `data-outside-month`, `data-unavailable`, `data-disabled`,
   * and in a range `data-in-range`, `data-range-start` and `data-range-end`.
   * `"data-today:after:hidden"` takes the dot off today.
   */
  readonly day_button?: string | undefined
}

/** The options of `CalendarRoot`. */
export interface CalendarOptions<
  Msg,
  C extends View.Children<Msg> = [],
  D extends View.Children<Msg> = []
> {
  /** Classes on the calendar. The size of a day is `--cell-size`: `"[--cell-size:--spacing(11)]"`. */
  readonly class?: string | undefined
  readonly classNames?: CalendarClassNames | undefined
  /** Draws six weeks in every month, so the calendar keeps its height. `true` by default. */
  readonly fixedWeeks?: boolean | undefined
  /** Draws the days of the months before and after in the first and last weeks. `true` by default. */
  readonly showOutsideDays?: boolean | undefined
  /**
   * What a month's caption shows in place of its title, such as two selects
   * that change the `month` prop. The title stays for screen readers.
   */
  readonly caption?: ((month: CalendarMonth) => C) | undefined
  /** What a day shows in place of its number, `calendar.dayNumber(date)`. */
  readonly day?: ((date: DateTime.Utc) => D) | undefined
  /** The names of the two buttons, for a calendar in another language than English. */
  readonly labels?: { readonly previous: string; readonly next: string } | undefined
}

const buttonClassNames =
  "relative flex size-(--cell-size) text-base sm:text-sm items-center justify-center rounded-lg text-foreground not-in-data-selected:hover:bg-accent disabled:pointer-events-none disabled:opacity-64 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"

const dayClassNames = [
  "outline-none focus-visible:z-1 focus-visible:ring-[3px] focus-visible:ring-ring/50",
  "data-unavailable:pointer-events-none data-unavailable:line-through data-unavailable:opacity-64!",
  "data-today:after:pointer-events-none data-today:after:absolute data-today:after:bottom-1 data-today:after:start-1/2 data-today:after:z-1 data-today:after:size-[3px] data-today:after:-translate-x-1/2 data-today:after:rounded-full data-today:after:bg-primary data-today:data-unavailable:after:bg-foreground/30"
].join(" ")

const singleDayClassNames =
  "[&:is([data-outside-month],[data-disabled],[data-unavailable]):not([data-selected])]:text-muted-foreground/72 data-selected:bg-primary data-selected:text-primary-foreground data-selected:transition-[border-radius,box-shadow] data-selected:data-today:after:bg-background!"

// The ends of the range are filled, and joined by the days between them.
const rangeDayClassNames = [
  "[&:is([data-outside-month],[data-disabled],[data-unavailable]):not([data-in-range])]:text-muted-foreground/72",
  "data-in-range:bg-primary data-in-range:text-primary-foreground",
  "data-in-range:not-data-range-start:rounded-s-none data-in-range:not-data-range-end:rounded-e-none",
  "data-in-range:not-data-range-start:not-data-range-end:bg-accent data-in-range:not-data-range-start:not-data-range-end:text-foreground",
  "data-range-start:transition-[border-radius,box-shadow] data-range-end:transition-[border-radius,box-shadow]",
  "data-range-start:data-today:after:bg-background! data-range-end:data-today:after:bg-background!"
].join(" ")

const disabledDayClassNames = "data-disabled:line-through data-today:data-disabled:after:bg-foreground/30"

// The kit disables a day drawn a second time, in the grid of the month next to its own. It can be picked in its own, so
// it looks open here, unless the whole calendar is disabled.
const repeatedDayClassNames =
  "disabled:opacity-100 in-data-disabled:line-through in-data-disabled:opacity-64! data-today:in-data-disabled:after:bg-foreground/30"

const weeksShown = (weeks: CalendarMonth["weeks"], fixedWeeks: boolean): CalendarMonth["weeks"] => {
  const last = weeks.at(-1)
  return !fixedWeeks || weeks.length >= 6 || last === undefined
    ? weeks
    : weeksShown([...weeks, last.map((day) => DateTime.add(day, { days: 7 }))], fixedWeeks)
}

/** Two letters for each weekday, or its short name in a language where two letters don't tell the days apart. */
const weekdayLabels = (weekdays: CalendarParts["weekdays"]): ReadonlyArray<string> => {
  const letters = weekdays.map(({ short }) => short.slice(0, 2))
  return new Set(letters).size === weekdays.length ? letters : weekdays.map(({ short }) => short)
}

/**
 * The whole calendar: previous and next, and for each month its title, the
 * weekdays and the days. Draw it from the `view` of the kit's `Calendar`, for
 * one date:
 * `Calendar(h, { props: { value, month, today }, onEmit: { Picked, RequestedMonth }, view: (calendar) => CalendarRoot(h, calendar) })`,
 * of its `RangeCalendar`, for a first and a last date, or in the popup of its
 * `DatePicker`.
 *
 * What it shows is the kit component's props: `months` side by side, `min` and
 * `max`, `unavailable` days, `firstDayOfWeek`, `locale`, `disabled`.
 */
export const CalendarRoot = <
  Msg,
  C extends View.Children<Msg> = [],
  D extends View.Children<Msg> = []
>(h: Html.H<Msg>, calendar: CalendarParts, options: CalendarOptions<Msg, C, D> = {}) => {
  const { caption, classNames = {}, day: dayContent, fixedWeeks = true, labels, showOutsideDays = true } = options
  const { months } = calendar
  const weekdays = weekdayLabels(calendar.weekdays)
  const weekdayClass = cn("size-(--cell-size) p-0 text-xs font-medium text-muted-foreground/72", classNames.weekday)
  const cellClass = cn(
    "size-(--cell-size) text-sm py-px",
    "has-data-outside-month:text-muted-foreground",
    calendar.anchor === undefined
      ? "has-data-outside-month:has-data-selected:bg-accent/50"
      : "has-data-outside-month:has-data-in-range:bg-accent/50",
    !showOutsideDays && "has-data-outside-month:invisible",
    classNames.day
  )
  const dayClassOf = (state: string) =>
    cn(
      buttonClassNames,
      dayClassNames,
      calendar.anchor === undefined ? singleDayClassNames : rangeDayClassNames,
      state,
      // The cell keeps its place in the week, without a button.
      !showOutsideDays && "data-outside-month:hidden",
      classNames.day_button
    )
  const dayClass = dayClassOf(disabledDayClassNames)
  const repeatedDayClass = dayClassOf(repeatedDayClassNames)
  // At `min` and `max` the design leaves its buttons as they are.
  const stepClassNames = cn(buttonClassNames, "disabled:pointer-events-auto disabled:opacity-100")

  const drawMonth = (month: CalendarMonth, index: number) => {
    const nextMonth = months[index + 1]
    const isRepeated = (date: DateTime.Utc): boolean =>
      (index > 0 && DateTime.isLessThan(date, month.month)) ||
      (nextMonth !== undefined && DateTime.isGreaterThanOrEqualTo(date, nextMonth.month))
    const drawDay = (date: DateTime.Utc) =>
      month.cell({ element: h.td.class(cellClass), date }).children(
        month.day({ element: h.button.class(isRepeated(date) ? repeatedDayClass : dayClass), date }).children(
          dayContent === undefined ? calendar.dayNumber(date) : dayContent(date)
        )
      )
    const title = (className: string) => month.heading(h.span.class(className)).children(month.title)
    return h.div.class(cn("w-full", classNames.month)).children(
      h.div
        .class(cn(
          "relative mx-(--cell-size) px-1 mb-1 flex h-(--cell-size) items-center justify-center z-2",
          classNames.month_caption
        ))
        .children(
          caption === undefined
            ? title(cn("text-base sm:text-sm font-medium flex items-center gap-2 h-full", classNames.caption_label))
            : h.div
              .class(cn(
                "w-full flex items-center text-base sm:text-sm justify-center h-(--cell-size) gap-1.5 *:[span]:font-medium",
                classNames.dropdowns
              ))
              .children(title("sr-only"), caption(month))
        ),
      month.grid(h.table).children(
        h.thead(
          h.tr(
            weekdays.map((label, column) =>
              calendar.weekday({ element: h.th.class(weekdayClass), index: column }).children(label)
            )
          )
        ),
        h.tbody(weeksShown(month.weeks, fixedWeeks).map((week) => h.tr(week.map(drawDay))))
      )
    )
  }

  return calendar.root(
    styled(h.div, "calendar", "w-fit [--cell-size:--spacing(10)] sm:[--cell-size:--spacing(9)]", options.class)
  ).children(
    h.div.class(cn("relative flex flex-col sm:flex-row gap-2", classNames.months)).children(
      h.nav.class(cn("absolute top-0 flex w-full justify-between z-1", classNames.nav)).children(
        calendar
          .previous(h.button.class(cn(stepClassNames, classNames.button_previous)))
          .attr("aria-label", labels?.previous)
          .children(ChevronLeftIcon(h, { class: "rtl:rotate-180" })),
        calendar
          .next(h.button.class(cn(stepClassNames, classNames.button_next)))
          .attr("aria-label", labels?.next)
          .children(ChevronRightIcon(h, { class: "rtl:rotate-180" }))
      ),
      months.map(drawMonth)
    )
  )
}
