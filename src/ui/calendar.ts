import { cn } from "#lib/cn"
import { type ClassOption, styled } from "#lib/element"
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

interface CalendarClassNames {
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

/** What a screen reader says, for a calendar in another language than English. */
interface CalendarLabels {
  readonly previous?: string | undefined
  readonly next?: string | undefined
  readonly monthDropdown?: string | undefined
  readonly yearDropdown?: string | undefined
  /** The column of the week numbers. */
  readonly weekNumberHeader?: string | undefined
  readonly weekNumber?: ((week: number) => string) | undefined
}

interface CalendarLook extends ClassOption {
  /** Classes added to each part of the calendar. */
  readonly classNames?: CalendarClassNames | undefined
  readonly labels?: CalendarLabels | undefined
}

interface CalendarContent<Msg, D extends View.Children<Msg>, W extends View.Children<Msg>> {
  /** Draws six weeks in every month, so the calendar keeps its height. On unless `false`. */
  readonly fixedWeeks?: boolean | undefined
  /** Draws the days of the months before and after in the first and last weeks. On unless `false`. */
  readonly showOutsideDays?: boolean | undefined
  /** Draws the number of each week before its days. */
  readonly showWeekNumber?: boolean | undefined
  /** The day of January that is always in week 1, `1` unless set. ISO weeks are `4`, with `firstDayOfWeek: 1`. */
  readonly firstWeekContainsDate?: 1 | 4 | undefined
  /** What a week shows in place of its number in two digits. */
  readonly weekNumber?: ((week: number) => W) | undefined
  /** What a day shows in place of its number, `calendar.dayNumber(date)`. */
  readonly day?: ((date: DateTime.Utc) => D) | undefined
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
  /** The first month the dropdowns go to. The buttons and the keys stop at the `min` and `max` of the `Calendar`. */
  readonly startMonth: DateTime.DateTime
  readonly endMonth: DateTime.DateTime
  /** Sent the first month to show, as `RequestedMonth` is: give both the same handler. */
  readonly onMonthChange: (payload: { readonly month: DateTime.Utc }) => NoInfer<Msg> | undefined
  /** The language of the dropdowns: the `locale` of the `Calendar`. */
  readonly locale?: CalendarProps["locale"]
}

/** The options of `CalendarRoot`. A caption is the month's title, dropdowns, or what `caption` draws. */
export type CalendarOptions<
  Msg,
  C extends View.Children<Msg> = [],
  D extends View.Children<Msg> = [],
  W extends View.Children<Msg> = []
> = CalendarLook & CalendarContent<Msg, D, W> & (CalendarTitleCaption<Msg, C> | CalendarDropdownCaption<Msg>)

const buttonClassNames =
  "relative flex size-(--cell-size) text-base sm:text-sm items-center justify-center rounded-lg text-foreground not-in-data-selected:hover:bg-accent disabled:pointer-events-none disabled:opacity-64 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"

const captionLabelClassNames = "text-base sm:text-sm font-medium flex items-center gap-2 h-full"

const dayClassNames =
  "outline-none focus-visible:z-1 focus-visible:ring-[3px] focus-visible:ring-ring/50 data-unavailable:pointer-events-none data-unavailable:line-through data-unavailable:opacity-64! data-today:after:pointer-events-none data-today:after:absolute data-today:after:bottom-1 data-today:after:start-1/2 data-today:after:z-1 data-today:after:size-[3px] data-today:after:-translate-x-1/2 data-today:after:rounded-full data-today:after:bg-primary data-today:data-unavailable:after:bg-foreground/30"

const singleDayClassNames =
  "[&:is([data-outside-month],[data-disabled],[data-unavailable]):not([data-selected])]:text-muted-foreground/72 data-selected:bg-primary data-selected:text-primary-foreground data-selected:transition-[border-radius,box-shadow] data-selected:data-today:after:bg-background!"

// The ends of the range are filled, and joined by the days between them.
const rangeDayClassNames =
  "[&:is([data-outside-month],[data-disabled],[data-unavailable]):not([data-in-range])]:text-muted-foreground/72 data-in-range:bg-primary data-in-range:text-primary-foreground data-in-range:not-data-range-start:rounded-s-none data-in-range:not-data-range-end:rounded-e-none data-in-range:not-data-range-start:not-data-range-end:bg-accent data-in-range:not-data-range-start:not-data-range-end:text-foreground data-range-start:transition-[border-radius,box-shadow] data-range-end:transition-[border-radius,box-shadow] data-range-start:data-today:after:bg-background! data-range-end:data-today:after:bg-background!"

/** The weeks of a month, and after them the days that make them six. */
const sixWeeks = ([[first]]: CalendarMonth["weeks"]) =>
  Array.from(
    { length: 6 },
    (_, week) => Array.from({ length: 7 }, (_, day) => DateTime.add(first, { days: week * 7 + day }))
  )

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

const firstOfMonth = (date: DateTime.DateTime): DateTime.Utc => DateTime.startOf(DateTime.removeTime(date), "month")

/** The month and the year of a caption, in the order of the language, each as a dropdown or as text. */
const captionDropdowns = <Msg>(
  h: Html.H<Msg>,
  shown: DateTime.Utc,
  /** How many months are shown before this one. */
  offset: number,
  disabled: boolean,
  options: CalendarLook & CalendarDropdownCaption<Msg>
) => {
  const { classNames = {}, labels = {}, locale } = options
  const minimum = firstOfMonth(options.startMonth)
  const maximum = firstOfMonth(options.endMonth)
  // As the calendar formats its dates: of the Gregorian calendar, in UTC.
  const shared = { calendar: "gregory", timeZone: "UTC" } as const
  const monthFormat = new Intl.DateTimeFormat(locale, { ...shared, month: "short" })
  const titleFormat = new Intl.DateTimeFormat(locale, { ...shared, month: "long", year: "numeric" })
  const titleParts = (month: DateTime.Utc) =>
    titleFormat.formatToParts(DateTime.toDateUtc(month)).filter(({ type }) => type === "month" || type === "year")
  const textOf = (month: DateTime.Utc, unit: "month" | "year") =>
    unit === "month"
      ? DateTime.formatIntl(month, monthFormat)
      : titleParts(month).find(({ type }) => type === unit)?.value

  const dropdown = (unit: "month" | "year", label: string, months: ReadonlyArray<DateTime.Utc>) =>
    h.span.class(cn(
      "relative has-focus:border-ring has-focus:ring-ring/50 has-focus:ring-[3px] border border-input shadow-xs/5 rounded-lg px-[calc(--spacing(3)-1px)] h-9 sm:h-8 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-me-1",
      classNames.dropdown_root
    )).children(
      h.select
        .class(cn("absolute bg-popover inset-0 opacity-0", classNames.dropdown))
        .attr("aria-label", label)
        .disabled(disabled)
        .value(String(DateTime.getPartUtc(shown, unit)))
        .on("change", ({ value }) => {
          const picked = DateTime.setPartsUtc(shown, { [unit]: Number(value) })
          return options.onMonthChange({
            month: DateTime.clamp(DateTime.subtract(picked, { months: offset }), { minimum, maximum })
          })
        })
        .children(months.map((month) =>
          h.option
            .attr("value", String(DateTime.getPartUtc(month, unit)))
            .disabled(unit === "month" && !DateTime.between(month, { minimum, maximum }))
            .children(textOf(month, unit))
        )),
      h.span.class(cn(captionLabelClassNames, classNames.caption_label)).attr("aria-hidden", "true").children(
        textOf(shown, unit),
        ChevronsUpDownIcon(h, { class: classNames.chevron })
      )
    )

  const month = options.captionLayout === "dropdown-years"
    ? h.span.children(textOf(shown, "month"))
    : dropdown(
      "month",
      labels.monthDropdown ?? "Choose the month",
      Array.from({ length: 12 }, (_, index) => DateTime.setPartsUtc(shown, { month: index + 1 }))
    )
  const firstYear = DateTime.getPartUtc(minimum, "year")
  const year = options.captionLayout === "dropdown-months"
    ? h.span.children(textOf(shown, "year"))
    : dropdown(
      "year",
      labels.yearDropdown ?? "Choose the year",
      Array.from(
        { length: DateTime.getPartUtc(maximum, "year") - firstYear + 1 },
        (_, index) => DateTime.setPartsUtc(shown, { year: firstYear + index })
      )
    )
  return titleParts(shown)[0]?.type === "year" ? [year, month] : [month, year]
}

/**
 * The whole calendar: previous and next, and for each month its title, the
 * weekdays and the days. Draw it from the `view` of a `Calendar`, for one date,
 * of a `RangeCalendar`, for a first and a last one, or in the popup of a
 * `DatePicker`:
 * `Calendar(h, { props: { value, month, today }, onEmit: { Picked, RequestedMonth }, view: (calendar) => CalendarRoot(h, calendar) })`.
 *
 * What it shows is set by the `props` there, such as `months`, `min` and
 * `unavailable`. To turn all the shown months at once, move `month` by as many
 * in your update of `RequestedMonth`.
 */
export const CalendarRoot = <
  Msg,
  C extends View.Children<Msg> = [],
  D extends View.Children<Msg> = [],
  W extends View.Children<Msg> = []
>(h: Html.H<Msg>, calendar: CalendarParts, options: CalendarOptions<Msg, C, D, W> = {}) => {
  const { classNames = {}, labels = {} } = options
  const { months } = calendar
  const weekdays = weekdayLabels(calendar.weekdays)
  const isRange = calendar.anchor !== undefined
  const hidesOutsideDays = options.showOutsideDays === false

  const root = calendar.root(
    styled(h.div, "calendar", "w-fit [--cell-size:--spacing(10)] sm:[--cell-size:--spacing(9)]", options.class)
  )
  const disabled = root.elementAttrs["data-disabled"] !== undefined

  const cellClass = cn(
    "size-(--cell-size) text-sm py-px",
    "has-data-outside-month:text-muted-foreground",
    isRange
      ? "has-data-outside-month:has-data-in-range:bg-accent/50"
      : "has-data-outside-month:has-data-selected:bg-accent/50",
    hidesOutsideDays && "has-data-outside-month:invisible",
    classNames.day
  )
  const dayClass = (state: string) =>
    cn(
      buttonClassNames,
      dayClassNames,
      isRange ? rangeDayClassNames : singleDayClassNames,
      state,
      // The cell keeps its place in the week, without a button.
      hidesOutsideDays && "data-outside-month:hidden",
      classNames.day_button
    )
  const ownDayClass = dayClass("data-disabled:line-through data-today:data-disabled:after:bg-foreground/30")
  // The kit disables a day that two months show in the one it isn't of. It looks open there when it can be picked in
  // its own.
  const repeatedDayClass = dayClass("disabled:opacity-100")

  const stepClass = (className: string | undefined) =>
    // The buttons don't fade at `min` and `max`.
    cn(buttonClassNames, "disabled:pointer-events-auto disabled:opacity-100", className)
  const chevron = { class: cn(classNames.chevron, "rtl:rotate-180") }

  const drawWeekNumber = (firstDay: DateTime.Utc) => {
    const week = weekNumberOf(firstDay, options.firstWeekContainsDate ?? 1)
    return h.th
      .key("week-number")
      .class(cn("size-(--cell-size) p-0 text-xs font-medium text-muted-foreground/72", classNames.week_number))
      .attrs({ role: "rowheader", scope: "row", "aria-label": labels.weekNumber?.(week) ?? `Week ${week}` })
      .children(options.weekNumber === undefined ? String(week).padStart(2, "0") : options.weekNumber(week))
  }

  const drawMonth = (month: CalendarMonth, index: number) => {
    const isOpenElsewhere = (date: DateTime.Utc): boolean => {
      const own = months.findLast((other) => DateTime.isGreaterThanOrEqualTo(date, other.month))
      return own !== undefined && own !== month &&
        own.day({ element: h.button, date }).elementAttrs["data-disabled"] === undefined
    }
    const drawDay = (date: DateTime.Utc) =>
      month.cell({ element: h.td.class(cellClass), date }).children(
        month.day({ element: h.button.class(isOpenElsewhere(date) ? repeatedDayClass : ownDayClass), date }).children(
          options.day === undefined ? calendar.dayNumber(date) : options.day(date)
        )
      )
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
          "onMonthChange" in options
            ? controls.children(captionDropdowns(h, month.month, index, disabled, options), title("sr-only"))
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
              calendar.weekday({
                element: h.th.class(
                  cn("size-(--cell-size) p-0 text-xs font-medium text-muted-foreground/72", classNames.weekday)
                ),
                index: column
              }).children(label)
            )
          )
        ),
        h.tbody.attr("class", classNames.weeks).children(
          (options.fixedWeeks === false ? month.weeks : sixWeeks(month.weeks)).map((week) =>
            h.tr.attr("class", classNames.week).children(
              options.showWeekNumber === true && drawWeekNumber(week[0]),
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
          .previous(h.button.class(stepClass(classNames.button_previous)))
          .attr("aria-label", labels.previous)
          .children(ChevronLeftIcon(h, chevron)),
        calendar
          .next(h.button.class(stepClass(classNames.button_next)))
          .attr("aria-label", labels.next)
          .children(ChevronRightIcon(h, chevron))
      ),
      months.map(drawMonth)
    )
  )
}
