import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronLeftIcon, ChevronRightIcon, ChevronsUpDownIcon } from "#lib/icons"
import { DateTime } from "effect"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Calendar, CalendarProps, RangeCalendar } from "effect/ui/kit"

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
  /** Around the navigation and every month. `"sm:flex-row-reverse"` shows the last month first. */
  readonly months?: string | undefined
  readonly nav?: string | undefined
  readonly button_previous?: string | undefined
  readonly button_next?: string | undefined
  /** Around one month's caption and grid. */
  readonly month?: string | undefined
  readonly month_caption?: string | undefined
  /** The title of the month, or what a dropdown shows. */
  readonly caption_label?: string | undefined
  /** The row that holds the dropdowns, or what the `caption` option draws. */
  readonly dropdowns?: string | undefined
  /** Around one dropdown. */
  readonly dropdown_root?: string | undefined
  /** The `<select>`, unseen over what the dropdown shows. */
  readonly dropdown?: string | undefined
  /** The icons of the two buttons and the dropdowns. */
  readonly chevron?: string | undefined
  /** The `<table>` of a month. */
  readonly month_grid?: string | undefined
  /** The row of the weekdays. */
  readonly weekdays?: string | undefined
  readonly weekday?: string | undefined
  readonly weeks?: string | undefined
  readonly week?: string | undefined
  /** The empty header over the week numbers. */
  readonly week_number_header?: string | undefined
  readonly week_number?: string | undefined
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

/** The names a screen reader says, for a calendar in another language than English. */
export interface CalendarLabels {
  readonly previous?: string | undefined
  readonly next?: string | undefined
  readonly monthDropdown?: string | undefined
  readonly yearDropdown?: string | undefined
  /** The column of the week numbers. */
  readonly weekNumberHeader?: string | undefined
  /** One week, by its number. */
  readonly weekNumber?: ((week: number) => string) | undefined
}

interface CalendarLook<Msg, D extends View.Children<Msg>, W extends View.Children<Msg>> {
  /** Classes on the calendar. The size of a day is `--cell-size`: `"[--cell-size:--spacing(11)]"`. */
  readonly class?: string | undefined
  readonly classNames?: CalendarClassNames | undefined
  /** Draws six weeks in every month, so the calendar keeps its height. `true` by default. */
  readonly fixedWeeks?: boolean | undefined
  /** Draws the days of the months before and after in the first and last weeks. `true` by default. */
  readonly showOutsideDays?: boolean | undefined
  /** Draws the number of each week before its days. */
  readonly showWeekNumber?: boolean | undefined
  /**
   * The day of January that is always in week 1: `1` by default. ISO weeks are `4`, with the kit's
   * `firstDayOfWeek: 1`.
   */
  readonly firstWeekContainsDate?: 1 | 4 | undefined
  /** What a week shows in place of its number in two digits. */
  readonly weekNumber?: ((week: number) => W) | undefined
  /** What a day shows in place of its number, `calendar.dayNumber(date)`. */
  readonly day?: ((date: DateTime.Utc) => D) | undefined
  readonly labels?: CalendarLabels | undefined
}

interface CalendarTitleCaption<Msg, C extends View.Children<Msg>> {
  readonly captionLayout?: "label" | undefined
  /**
   * What a month's caption shows in place of its title, such as two `Select`s
   * that change the `month` prop. The title stays for screen readers.
   */
  readonly caption?: ((month: CalendarMonth) => C) | undefined
}

interface CalendarDropdownCaption<Msg> {
  /**
   * Shows the month, the year or both as a dropdown to go to another one. They
   * are the Gregorian calendar's: for a `"persian"` one, draw your own with `caption`.
   */
  readonly captionLayout: "dropdown" | "dropdown-months" | "dropdown-years"
  /**
   * The first and the last month the dropdowns go to. The two buttons and the
   * keys stop at the kit's own `min` and `max`.
   */
  readonly startMonth: DateTime.DateTime
  readonly endMonth: DateTime.DateTime
  /** Sent the first month to show, as the kit's `RequestedMonth` is: give both the same handler. */
  readonly onMonthChange: (payload: { readonly month: DateTime.Utc }) => NoInfer<Msg> | undefined
  /** The language of the dropdowns: the `locale` the kit component has. */
  readonly locale?: CalendarProps["locale"]
}

/** The options of `CalendarRoot`. A caption is the month's title, dropdowns, or what `caption` draws. */
export type CalendarOptions<
  Msg,
  C extends View.Children<Msg> = [],
  D extends View.Children<Msg> = [],
  W extends View.Children<Msg> = []
> = CalendarLook<Msg, D, W> & (CalendarTitleCaption<Msg, C> | CalendarDropdownCaption<Msg>)

const buttonClassNames =
  "relative flex size-(--cell-size) text-base sm:text-sm items-center justify-center rounded-lg text-foreground not-in-data-selected:hover:bg-accent disabled:pointer-events-none disabled:opacity-64 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"

const captionLabelClassNames = "text-base sm:text-sm font-medium flex items-center gap-2 h-full"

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

// The kit disables a day drawn a second time, in the grid of the month next to its own. One that can be picked in its
// own looks open here.
const repeatedDayClassNames = "disabled:opacity-100"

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

/** The number of a week, from its first day: week 1 is the one with the 1st or the 4th of January in it. */
const weekNumberOf = (firstDay: DateTime.Utc, firstWeekContainsDate: 1 | 4): number => {
  // The day whose year is the year the week counts in.
  const pivot = DateTime.add(firstDay, { days: 7 - firstWeekContainsDate })
  const days = (DateTime.toEpochMillis(pivot) - DateTime.toEpochMillis(DateTime.startOf(pivot, "year"))) / 86_400_000
  return Math.floor(days / 7) + 1
}

const hasDropdowns = <Msg, C extends View.Children<Msg>>(
  options: CalendarTitleCaption<Msg, C> | CalendarDropdownCaption<Msg>
): options is CalendarDropdownCaption<Msg> => options.captionLayout !== undefined && options.captionLayout !== "label"

const firstOfMonth = (date: DateTime.DateTime): DateTime.Utc => DateTime.startOf(DateTime.removeTime(date), "month")

/** The month and the year of a caption, in the order of the language, each as a dropdown or as text. */
const drawDropdowns = <Msg>(
  h: Html.H<Msg>,
  shown: DateTime.Utc,
  /** How many months are shown before this one. */
  offset: number,
  options: CalendarDropdownCaption<Msg>,
  isDisabled: boolean,
  classNames: CalendarClassNames,
  labels: CalendarLabels
) => {
  const { captionLayout, onMonthChange } = options
  const locale = options.locale as string | Array<string> | undefined
  const first = firstOfMonth(options.startMonth)
  const last = firstOfMonth(options.endMonth)
  // As the kit formats its dates: of the Gregorian calendar, in UTC.
  const shared = { calendar: "gregory", timeZone: "UTC" } as const
  const monthFormat = new Intl.DateTimeFormat(locale, { ...shared, month: "short" })
  const yearFormat = new Intl.DateTimeFormat(locale, { ...shared, month: "long", year: "numeric" })
  const partsOf = (month: DateTime.Utc) => yearFormat.formatToParts(DateTime.toDateUtc(month))
  const monthLabel = (month: DateTime.Utc) => DateTime.formatIntl(month, monthFormat)
  const yearLabel = (month: DateTime.Utc) => partsOf(month).find(({ type }) => type === "year")!.value

  const dropdown = (
    unit: "month" | "year",
    label: string,
    items: ReadonlyArray<{ readonly value: number; readonly label: string; readonly disabled?: boolean }>
  ) =>
    h.span.class(cn(
      "relative has-focus:border-ring has-focus:ring-ring/50 has-focus:ring-[3px] border border-input shadow-xs/5 rounded-lg px-[calc(--spacing(3)-1px)] h-9 sm:h-8 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-me-1",
      classNames.dropdown_root
    )).children(
      h.select
        .class(cn("absolute bg-popover inset-0 opacity-0", classNames.dropdown))
        .attr("aria-label", label)
        .disabled(isDisabled)
        .value(String(DateTime.getPartUtc(shown, unit)))
        .on("change", ({ value }) => {
          const picked = DateTime.setPartsUtc(shown, { [unit]: Number(value) })
          const month = DateTime.max(DateTime.min(DateTime.subtract(picked, { months: offset }), last), first)
          return onMonthChange({ month })
        })
        .children(items.map((item) =>
          h.option.attr("value", String(item.value)).disabled(item.disabled === true).children(item.label)
        )),
      h.span.class(cn(captionLabelClassNames, classNames.caption_label)).attr("aria-hidden", "true").children(
        unit === "month" ? monthLabel(shown) : yearLabel(shown),
        ChevronsUpDownIcon(h, { class: classNames.chevron })
      )
    )

  const monthControl = captionLayout === "dropdown-years"
    ? h.span.children(monthLabel(shown))
    : dropdown(
      "month",
      labels.monthDropdown ?? "Choose the month",
      Array.from({ length: 12 }, (_, index) => {
        const month = DateTime.setPartsUtc(shown, { month: index + 1 })
        const disabled = DateTime.isLessThan(month, first) || DateTime.isGreaterThan(month, last)
        return { value: index + 1, label: monthLabel(month), disabled }
      })
    )
  const firstYear = DateTime.getPartUtc(first, "year")
  const yearControl = captionLayout === "dropdown-months"
    ? h.span.children(yearLabel(shown))
    : dropdown(
      "year",
      labels.yearDropdown ?? "Choose the year",
      Array.from({ length: Math.max(0, DateTime.getPartUtc(last, "year") - firstYear + 1) }, (_, index) => ({
        value: firstYear + index,
        label: yearLabel(DateTime.setPartsUtc(shown, { year: firstYear + index }))
      }))
    )
  const isYearFirst = partsOf(shown).find(({ type }) => type === "month" || type === "year")?.type === "year"
  return isYearFirst ? [yearControl, monthControl] : [monthControl, yearControl]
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
 * `max`, `unavailable` days, `firstDayOfWeek`, `locale`, `disabled`. To turn
 * all the shown months at once, move `month` by as many in your update of
 * `RequestedMonth`.
 */
export const CalendarRoot = <
  Msg,
  C extends View.Children<Msg> = [],
  D extends View.Children<Msg> = [],
  W extends View.Children<Msg> = []
>(h: Html.H<Msg>, calendar: CalendarParts, options: CalendarOptions<Msg, C, D, W> = {}) => {
  const { classNames = {}, day: dayContent, fixedWeeks = true, labels = {}, showOutsideDays = true } = options
  const { months } = calendar
  const weekdays = weekdayLabels(calendar.weekdays)
  const weekdayClass = cn("size-(--cell-size) p-0 text-xs font-medium text-muted-foreground/72", classNames.weekday)
  const weekNumberClass = cn(
    "size-(--cell-size) p-0 text-xs font-medium text-muted-foreground/72",
    classNames.week_number
  )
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

  const root = calendar.root(
    styled(h.div, "calendar", "w-fit [--cell-size:--spacing(10)] sm:[--cell-size:--spacing(9)]", options.class)
  )
  const isDisabled = root.elementAttrs["data-disabled"] !== undefined

  const drawMonth = (month: CalendarMonth, index: number) => {
    const previousMonth = months[index - 1]
    const nextMonth = months[index + 1]
    /** Whether the day is one of another shown month, and open there. */
    const isOpenElsewhere = (date: DateTime.Utc): boolean => {
      const own = DateTime.isLessThan(date, month.month)
        ? previousMonth
        : nextMonth !== undefined && DateTime.isGreaterThanOrEqualTo(date, nextMonth.month)
        ? nextMonth
        : undefined
      return own !== undefined && own.day({ element: h.button, date }).elementAttrs["data-disabled"] === undefined
    }
    const drawDay = (date: DateTime.Utc) =>
      month.cell({ element: h.td.class(cellClass), date }).children(
        month.day({ element: h.button.class(isOpenElsewhere(date) ? repeatedDayClass : dayClass), date }).children(
          dayContent === undefined ? calendar.dayNumber(date) : dayContent(date)
        )
      )
    const drawWeekNumber = (firstDay: DateTime.Utc) => {
      const week = weekNumberOf(firstDay, options.firstWeekContainsDate ?? 1)
      return h.th.key("week-number").class(weekNumberClass)
        .attrs({ role: "rowheader", scope: "row", "aria-label": labels.weekNumber?.(week) ?? `Week ${week}` })
        .children(options.weekNumber === undefined ? String(week).padStart(2, "0") : options.weekNumber(week))
    }
    const title = (className: string) => month.heading(h.span.class(className)).children(month.title)
    const controls = h.div.class(cn(
      "w-full flex items-center text-base sm:text-sm justify-center h-(--cell-size) gap-1.5 *:[span]:font-medium",
      classNames.dropdowns
    ))
    return h.div.class(cn("w-full", classNames.month)).children(
      h.div
        .class(cn(
          "relative mx-(--cell-size) px-1 mb-1 flex h-(--cell-size) items-center justify-center z-2",
          classNames.month_caption
        ))
        .children(
          hasDropdowns(options)
            ? controls.children(
              drawDropdowns(h, month.month, index, options, isDisabled, classNames, labels),
              title("sr-only")
            )
            : options.caption === undefined
            ? title(cn(captionLabelClassNames, classNames.caption_label))
            : controls.children(options.caption(month), title("sr-only"))
        ),
      month.grid(h.table.attr("class", classNames.month_grid)).children(
        h.thead(
          h.tr.attr("class", classNames.weekdays).children(
            options.showWeekNumber === true &&
              h.th.key("week-number").attrs({
                "aria-label": labels.weekNumberHeader ?? "Week number",
                class: classNames.week_number_header,
                scope: "col"
              }),
            weekdays.map((label, column) =>
              calendar.weekday({ element: h.th.class(weekdayClass), index: column }).children(label)
            )
          )
        ),
        h.tbody.attr("class", classNames.weeks).children(
          weeksShown(month.weeks, fixedWeeks).map((week) =>
            h.tr.attr("class", classNames.week).children(
              options.showWeekNumber === true && drawWeekNumber(week[0]!),
              week.map(drawDay)
            )
          )
        )
      )
    )
  }

  return root.children(
    h.div.class(cn("relative flex flex-col sm:flex-row gap-2", classNames.months)).children(
      h.nav.class(cn("absolute top-0 flex w-full justify-between z-1", classNames.nav)).children(
        calendar
          .previous(h.button.class(cn(stepClassNames, classNames.button_previous)))
          .attr("aria-label", labels.previous)
          .children(ChevronLeftIcon(h, { class: cn(classNames.chevron, "rtl:rotate-180") })),
        calendar
          .next(h.button.class(cn(stepClassNames, classNames.button_next)))
          .attr("aria-label", labels.next)
          .children(ChevronRightIcon(h, { class: cn(classNames.chevron, "rtl:rotate-180") }))
      ),
      months.map(drawMonth)
    )
  )
}
