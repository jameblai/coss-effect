import { DateTime, Effect, Schema } from "effect"
import { Component, Mount, UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { ChevronLeftIcon, ChevronRightIcon, ChevronsUpDownIcon } from "#lib/icons"

// --- dates --------------------------------------------------------------------

const dayMillis = 86_400_000

/** Every date is worked with as midnight UTC. */
const toDay = (date: DateTime.DateTime): DateTime.Utc => DateTime.removeTime(date)
const addDays = (date: DateTime.Utc, days: number): DateTime.Utc => DateTime.add(date, { days })
const addMonths = (month: DateTime.Utc, months: number): DateTime.Utc => DateTime.add(month, { months })
const yearOf = (date: DateTime.Utc): number => DateTime.getPartUtc(date, "year")
// 0 for January.
const monthOf = (date: DateTime.Utc): number => DateTime.getPartUtc(date, "month") - 1
const monthDate = (year: number, month: number): DateTime.Utc => {
  // `Date.UTC` reads the years 0 to 99 as 1900 to 1999.
  const date = new Date(0)
  date.setUTCFullYear(year, month, 1)
  return DateTime.makeUnsafe(date.getTime())
}
const startOfMonth = (date: DateTime.DateTime): DateTime.Utc => {
  const day = toDay(date)
  return monthDate(yearOf(day), monthOf(day))
}
const sameDay = (a: DateTime.Utc, b: DateTime.Utc): boolean => a.epochMilliseconds === b.epochMilliseconds
const daysBetween = (later: DateTime.Utc, earlier: DateTime.Utc): number =>
  (later.epochMilliseconds - earlier.epochMilliseconds) / dayMillis
const monthsBetween = (later: DateTime.Utc, earlier: DateTime.Utc): number =>
  (yearOf(later) - yearOf(earlier)) * 12 + monthOf(later) - monthOf(earlier)
const weekdayOf = (date: DateTime.Utc): number => DateTime.getPartUtc(date, "weekDay")

const Day = Schema.Union([Schema.DateTimeUtc, Schema.DateTimeZoned])

// --- selection ----------------------------------------------------------------

/**
 * A range of days, both ends included: what a `mode: "range"` calendar takes as
 * `selected` and hands to `onSelect`. `to` is `null` while only the first day is
 * known. Use this schema for the field of your Model that holds it.
 */
export const CalendarDateRange = Schema.Struct({
  from: Schema.DateTimeUtc,
  to: Schema.NullOr(Schema.DateTimeUtc)
})
export type CalendarDateRange = typeof CalendarDateRange.Type

/** A range as `selected` accepts it: any `DateTime`, and `to` may be left out. */
export interface CalendarDateRangeInput {
  readonly from: DateTime.DateTime
  readonly to?: DateTime.DateTime | null | undefined
}

/**
 * Days that match: every day (`true`), one date, several dates, a range,
 * the days before or after a date (both together: outside the two, or strictly
 * between them when `before` is the later one), days of the week (`0` is
 * Sunday), or whatever a function answers `true` for.
 */
export type CalendarMatcher =
  | boolean
  | DateTime.DateTime
  | ReadonlyArray<DateTime.DateTime>
  | CalendarDateRangeInput
  | { readonly before: DateTime.DateTime; readonly after?: DateTime.DateTime | undefined }
  | { readonly after: DateTime.DateTime; readonly before?: DateTime.DateTime | undefined }
  | { readonly dayOfWeek: number | ReadonlyArray<number> }
  | ((date: DateTime.Utc) => boolean)

export type CalendarMatchers = CalendarMatcher | ReadonlyArray<CalendarMatcher>

interface Range {
  readonly from: DateTime.Utc
  readonly to: DateTime.Utc | null
}

const rangeOf = (range: CalendarDateRangeInput | null | undefined): Range | null =>
  range == null ? null : { from: toDay(range.from), to: range.to == null ? null : toDay(range.to) }

const rangeIncludes = (range: Range, date: DateTime.Utc, excludeEnds: boolean): boolean => {
  if (range.to === null) return !excludeEnds && sameDay(date, range.from)
  const inverted = daysBetween(range.to, range.from) < 0
  const from = inverted ? range.to : range.from
  const to = inverted ? range.from : range.to
  const margin = excludeEnds ? 1 : 0
  return daysBetween(date, from) >= margin && daysBetween(to, date) >= margin
}

const isList = <A>(value: unknown): value is ReadonlyArray<A> => Array.isArray(value)

/** Turns matchers into a predicate, normalising their dates once. */
const matcherOf = (matchers: CalendarMatchers | undefined): (date: DateTime.Utc) => boolean => {
  if (matchers === undefined || matchers === false) return () => false
  if (isList<CalendarMatcher>(matchers)) {
    const all = matchers.map((matcher) => matcherOf(matcher))
    return (date) => all.some((matches) => matches(date))
  }
  if (typeof matchers === "boolean") return () => matchers
  if (typeof matchers === "function") return matchers
  if (DateTime.isDateTime(matchers)) {
    const day = toDay(matchers)
    return (date) => sameDay(date, day)
  }
  if ("from" in matchers) {
    const range = rangeOf(matchers)!
    return (date) => rangeIncludes(range, date, false)
  }
  if ("dayOfWeek" in matchers) {
    const days = [matchers.dayOfWeek].flat()
    return (date) => days.includes(weekdayOf(date))
  }
  const before = matchers.before === undefined ? undefined : toDay(matchers.before)
  const after = matchers.after === undefined ? undefined : toDay(matchers.after)
  return (date) => {
    const isBefore = before !== undefined && daysBetween(before, date) > 0
    const isAfter = after !== undefined && daysBetween(date, after) > 0
    return before !== undefined && after !== undefined && daysBetween(before, after) > 0
      ? isBefore && isAfter
      : isBefore || isAfter
  }
}

const addToRange = (
  date: DateTime.Utc,
  range: Range | null,
  min: number,
  max: number,
  required: boolean
): CalendarDateRange | null => {
  const only: CalendarDateRange = { from: date, to: min > 0 ? null : date }
  let next: CalendarDateRange | null
  if (range === null) next = only
  else if (range.to === null) {
    next = sameDay(range.from, date)
      ? min === 0 ? { from: range.from, to: date } : required ? { from: range.from, to: null } : null
      : daysBetween(date, range.from) < 0
      ? { from: date, to: range.from }
      : { from: range.from, to: date }
  } else if (sameDay(range.from, date) && sameDay(range.to, date)) next = required ? range : null
  else if (sameDay(range.from, date) || sameDay(range.to, date)) next = only
  else next = daysBetween(date, range.from) < 0 ? { from: date, to: range.to } : { from: range.from, to: date }
  if (next !== null && next.to !== null) {
    const length = daysBetween(next.to, next.from)
    if ((max > 0 && length > max) || (min > 1 && length < min)) return { from: date, to: null }
  }
  return next
}

/** What a mode needs: which days are selected, and what a press on a day makes of the selection. */
interface Selection<Msg> {
  readonly isSelected: (date: DateTime.Utc) => boolean
  readonly range: Range | null
  readonly select: (date: DateTime.Utc) => Msg | undefined
}

const selectionOf = <Msg, R>(
  options: CalendarOptions<Msg, R>,
  isDisabled: (date: DateTime.Utc) => boolean
): Selection<Msg> => {
  if (options.mode === "multiple") {
    const { max, min, onSelect, required } = options
    const selected = (options.selected ?? []).map(toDay)
    const isSelected = (date: DateTime.Utc) => selected.some((day) => sameDay(day, date))
    return {
      isSelected,
      range: null,
      select: (date) => {
        if (!isSelected(date)) return onSelect?.(selected.length === max ? [date] : [...selected, date], date)
        if (selected.length === min || (required === true && selected.length === 1)) return undefined
        return onSelect?.(selected.filter((day) => !sameDay(day, date)), date)
      }
    }
  }
  if (options.mode === "range") {
    const { max = 0, min = 0, onSelect } = options
    const required = options.required === true
    const range = rangeOf(options.selected)
    return {
      isSelected: (date) => range !== null && rangeIncludes(range, date, false),
      range,
      select: (date) => {
        const starts = options.resetOnSelect === true && (range === null || range.to !== null)
        const single = range !== null && range.to !== null && sameDay(range.from, range.to) &&
          sameDay(range.from, date)
        const next = starts
          ? !required && single ? null : { from: date, to: null }
          : addToRange(date, range, min, max, required)
        if (options.excludeDisabled === true && next !== null && next.to !== null) {
          for (let day = next.from; daysBetween(next.to, day) >= 0; day = addDays(day, 1)) {
            if (isDisabled(day)) return onSelect?.({ from: date, to: null }, date)
          }
        }
        return onSelect?.(next, date)
      }
    }
  }
  const selected = options.selected == null ? null : toDay(options.selected)
  const isSelected = (date: DateTime.Utc) => selected !== null && sameDay(selected, date)
  return {
    isSelected,
    range: null,
    select: (date) => options.onSelect?.(options.required !== true && isSelected(date) ? null : date, date)
  }
}

// --- months -------------------------------------------------------------------

const NavigationProps = {
  month: Schema.optional(Day),
  defaultMonth: Schema.optional(Day),
  today: Day,
  // Normalised: the first day of the first month and of the last month.
  startMonth: Schema.NullOr(Schema.DateTimeUtc),
  endMonth: Schema.NullOr(Schema.DateTimeUtc),
  numberOfMonths: Schema.Number,
  pagedNavigation: Schema.Boolean,
  disableNavigation: Schema.Boolean
} as const

type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** A day as one of the shown months draws it: a day at a month's end shows in the grid of the next one too. */
const ShownDay = Schema.Struct({ date: Schema.DateTimeUtc, month: Schema.DateTimeUtc })
type ShownDay = typeof ShownDay.Type

const sameShownDay = (a: ShownDay | null, b: ShownDay | null): boolean =>
  a !== null && b !== null && sameDay(a.date, b.date) && sameDay(a.month, b.month)

/** The caller's matchers, as the calendar's keyboard and tab stop ask them. */
interface DayRules {
  readonly isDisabled: (date: DateTime.Utc) => boolean
  readonly isHidden: (date: DateTime.Utc) => boolean
  readonly isSelected: (date: DateTime.Utc) => boolean
}

const CalendarMonthsProps = Schema.Struct({
  ...NavigationProps,
  days: Schema.declare((u): u is DayRules => typeof u === "object" && u !== null && "isDisabled" in u),
  weekStartsOn: Schema.Literals([0, 1, 2, 3, 4, 5, 6]),
  fixedWeeks: Schema.Boolean,
  reverseMonths: Schema.Boolean,
  rightToLeft: Schema.Boolean,
  autoFocus: Schema.Boolean
})
type CalendarMonthsProps = typeof CalendarMonthsProps.Type
type Navigation = Pick<CalendarMonthsProps, keyof typeof NavigationProps>

/** The first shown month for a wanted one, moved inside `startMonth` and `endMonth`. */
const firstMonthOf = (props: Navigation, wanted: DateTime.DateTime): DateTime.Utc => {
  const { endMonth, numberOfMonths, startMonth } = props
  let month = startOfMonth(wanted)
  if (endMonth !== null && monthsBetween(endMonth, month) < numberOfMonths - 1) {
    month = addMonths(endMonth, 1 - numberOfMonths)
  }
  return startMonth !== null && monthsBetween(month, startMonth) < 0 ? startMonth : month
}

const initialMonth = (props: Navigation): DateTime.Utc =>
  firstMonthOf(props, props.month ?? props.defaultMonth ?? props.today)

const shownMonth = (props: Navigation, own: DateTime.Utc): DateTime.Utc =>
  props.month === undefined ? own : firstMonthOf(props, props.month)

/** `wanted`, or the nearest month that can be reached. */
const reachableMonth = (
  wanted: DateTime.Utc,
  { endMonth, startMonth }: Pick<Navigation, "startMonth" | "endMonth">
): DateTime.Utc =>
  startMonth !== null && monthsBetween(wanted, startMonth) < 0
    ? startMonth
    : endMonth !== null && monthsBetween(endMonth, wanted) < 0
    ? endMonth
    : wanted

/** How many months fit before `endMonth`. */
const shownCount = (props: Navigation, first: DateTime.Utc): number =>
  props.endMonth === null
    ? props.numberOfMonths
    : Math.max(1, Math.min(props.numberOfMonths, monthsBetween(props.endMonth, first) + 1))

const stepMonth = (props: Navigation, first: DateTime.Utc, direction: -1 | 1): DateTime.Utc | undefined => {
  if (props.disableNavigation) return undefined
  if (direction < 0 && props.startMonth !== null && monthsBetween(first, props.startMonth) <= 0) return undefined
  if (direction > 0 && props.endMonth !== null && monthsBetween(props.endMonth, first) < props.numberOfMonths) {
    return undefined
  }
  return addMonths(first, direction * (props.pagedNavigation ? props.numberOfMonths : 1))
}

interface ShownMonth {
  readonly month: DateTime.Utc
  readonly weeks: ReadonlyArray<ReadonlyArray<DateTime.Utc>>
}

const startOfWeek = (date: DateTime.Utc, weekStartsOn: number): DateTime.Utc =>
  addDays(date, -((weekdayOf(date) - weekStartsOn + 7) % 7))

/** The whole weeks a month shows, always six when `fixedWeeks`. */
const weeksOf = (month: DateTime.Utc, weekStartsOn: WeekDay, fixedWeeks: boolean): ShownMonth["weeks"] => {
  const first = startOfWeek(month, weekStartsOn)
  const count = fixedWeeks ? 6 : Math.ceil(daysBetween(addMonths(month, 1), first) / 7)
  return Array.from({ length: count }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day)))
}

/** The shown months, in the order they are drawn. */
const shownMonths = (props: CalendarMonthsProps, own: DateTime.Utc): ReadonlyArray<ShownMonth> => {
  const first = shownMonth(props, own)
  const months = Array.from({ length: shownCount(props, first) }, (_, index) => {
    const month = addMonths(first, index)
    return { month, weeks: weeksOf(month, props.weekStartsOn, props.fixedWeeks) }
  })
  return props.reverseMonths ? months.reverse() : months
}

const isShown = (months: ReadonlyArray<ShownMonth>, day: ShownDay): boolean =>
  months.some(({ month, weeks }) =>
    sameDay(month, day.month) && weeks.some((week) => week.some((date) => sameDay(date, day.date)))
  )

/** The day Tab reaches: the last one that had focus, else a selected day, today, or the first that can be pressed. */
const tabStopOf = (
  { days, endMonth, startMonth, today }: CalendarMonthsProps,
  months: ReadonlyArray<ShownMonth>,
  lastFocused: ShownDay | null
): ShownDay | null => {
  let first: ShownDay | null = null
  let selected: ShownDay | null = null
  let todayStop: ShownDay | null = null
  for (const { month } of months) {
    if (startMonth !== null && monthsBetween(month, startMonth) < 0) continue
    if (endMonth !== null && monthsBetween(endMonth, month) < 0) continue
    const next = addMonths(month, 1)
    for (let date = month; daysBetween(next, date) > 0; date = addDays(date, 1)) {
      if (days.isDisabled(date) || days.isHidden(date)) continue
      const day = { date, month }
      if (sameShownDay(day, lastFocused)) return day
      first ??= day
      if (days.isSelected(date)) selected ??= day
      if (sameDay(date, toDay(today))) todayStop ??= day
    }
  }
  return selected ?? todayStop ?? first
}

const Move = Schema.Struct({
  by: Schema.Literals(["day", "week", "month", "year", "endOfWeek"]),
  direction: Schema.Literals([-1, 1])
})
type Move = typeof Move.Type

const moveOf = ({ key, shift }: Html.KeyPayload, rightToLeft: boolean): Move | undefined => {
  const forward = rightToLeft ? -1 : 1
  switch (key) {
    case "ArrowLeft":
      return { by: shift ? "month" : "day", direction: rightToLeft ? 1 : -1 }
    case "ArrowRight":
      return { by: shift ? "month" : "day", direction: forward }
    case "ArrowUp":
      return { by: shift ? "year" : "week", direction: -1 }
    case "ArrowDown":
      return { by: shift ? "year" : "week", direction: 1 }
    case "PageUp":
      return { by: shift ? "year" : "month", direction: -1 }
    case "PageDown":
      return { by: shift ? "year" : "month", direction: 1 }
    case "Home":
      return { by: "endOfWeek", direction: -1 }
    case "End":
      return { by: "endOfWeek", direction: 1 }
    default:
      return undefined
  }
}

/** The day a key moves to, repeating the move over days that can't be pressed. */
const moveFrom = (
  from: DateTime.Utc,
  { by, direction }: Move,
  { days, endMonth, startMonth, weekStartsOn }: CalendarMonthsProps
): DateTime.Utc | null => {
  let date = from
  for (let attempt = 0; attempt <= 365; attempt++) {
    const moved = by === "day"
      ? addDays(date, direction)
      : by === "week"
      ? addDays(date, direction * 7)
      : by === "month"
      ? addMonths(date, direction)
      : by === "year"
      ? addMonths(date, direction * 12)
      : addDays(startOfWeek(date, weekStartsOn), direction < 0 ? 0 : 6)
    date = direction < 0 && startMonth !== null
      ? DateTime.max(startMonth, moved)
      : direction > 0 && endMonth !== null
      ? DateTime.min(addDays(addMonths(endMonth, 1), -1), moved)
      : moved
    if (!days.isDisabled(date) && !days.isHidden(date)) return date
  }
  return null
}

const FocusCalendarDay = Mount.make("FocusCalendarDay", {}, (button: HTMLElement) =>
  Effect.sync(() => {
    button.focus()
    return Component.noop
  }))

const CalendarMonthsMessage = UiSchema.TaggedEnum({
  PressedDay: { day: ShownDay },
  FocusedDay: { day: ShownDay },
  BlurredDay: { day: ShownDay },
  PressedKey: { day: ShownDay, move: Move },
  ClickedStep: { direction: Schema.Literals([-1, 1]) },
  RequestedMonth: { month: Schema.DateTimeUtc }
})

const CalendarMonthsEvents = UiSchema.TaggedEnum({
  Picked: { date: Schema.DateTimeUtc },
  ChangedMonth: { month: Schema.DateTimeUtc }
})

/** Remembers the shown month for a calendar whose `month` isn't controlled, and which day has focus. */
const CalendarMonths = Html.component({
  name: "CalendarMonths",
  props: CalendarMonthsProps,
  model: Schema.Struct({
    month: Schema.DateTimeUtc,
    focused: Schema.NullOr(ShownDay),
    // `focused` is in a month a key just moved to, and its button doesn't have focus yet.
    changingMonth: Schema.Boolean,
    lastFocused: Schema.NullOr(ShownDay)
  }),
  message: CalendarMonthsMessage,
  events: CalendarMonthsEvents
}).make({
  init: ({ props }) => {
    const month = initialMonth(props)
    return {
      month,
      focused: props.autoFocus ? tabStopOf(props, shownMonths(props, month), null) : null,
      changingMonth: false,
      lastFocused: null
    }
  },
  update: ($, message) => {
    const goTo = (wanted: DateTime.Utc, focus?: ShownDay) => {
      if ($.props.disableNavigation) return $.model
      const month = reachableMonth(wanted, $.props)
      return $.evolve(focus === undefined ? { month } : { month, focused: focus, changingMonth: true }).emit(CalendarMonthsEvents.ChangedMonth({ month }))
    }
    return CalendarMonthsMessage.match(message, {
      PressedDay: ({ day }) => {
        const focused = $.evolve({ focused: day, changingMonth: false })
        return $.props.days.isDisabled(day.date)
          ? focused
          : focused.emit(CalendarMonthsEvents.Picked({ date: day.date }))
      },
      FocusedDay: ({ day }) =>
        sameShownDay(day, $.model.focused) && !$.model.changingMonth
          ? $.model
          : $.evolve({ focused: day, changingMonth: false }),
      BlurredDay: ({ day }) => {
        const { changingMonth, focused, lastFocused } = $.model
        const months = shownMonths($.props, $.model.month)
        const shown = focused !== null && isShown(months, focused)
        // Its month left the page under the focus, which is on its way to the new month.
        if (focused === null || !isShown(months, day) || (changingMonth && shown)) return $.model
        const current = shown ? focused : tabStopOf($.props, months, lastFocused)
        // A key has already moved the focus on when the day it came from loses it.
        return $.evolve({
          focused: sameShownDay(day, current) ? null : current,
          changingMonth: false,
          lastFocused: current
        })
      },
      PressedKey: ({ day, move }) => {
        const date = moveFrom(day.date, move, $.props)
        if (date === null) return $.model
        const target = { date, month: startOfMonth(date) }
        return isShown(shownMonths($.props, $.model.month), target)
          ? $.evolve({ focused: target, changingMonth: false })
          : goTo(target.month, target)
      },
      ClickedStep: ({ direction }) => {
        const month = stepMonth($.props, shownMonth($.props, $.model.month), direction)
        return month === undefined ? $.model : goTo(month)
      },
      RequestedMonth: ({ month }) => goTo(month)
    })
  },
  parts: (p, model) => {
    const props = p.props
    const month = shownMonth(props, model.month)
    const months = shownMonths(props, model.month)
    const tabStop = tabStopOf(props, months, model.lastFocused)
    // Focus goes to the tab stop when its day isn't shown any more.
    const focused = model.focused !== null && !isShown(months, model.focused) ? tabStop : model.focused
    const step = (direction: -1 | 1) => {
      const target = stepMonth(props, month, direction)
      return {
        target,
        button: p.part("button", (b) =>
          target !== undefined ? b.on("click", CalendarMonthsMessage.ClickedStep({ direction })) : b)
      }
    }
    return {
      months,
      isFocused: (day: ShownDay): boolean => sameShownDay(day, focused),
      day: p.part("button", (b, day: ShownDay) => {
        const button = b
          .attrs({ type: "button", tabindex: sameShownDay(day, tabStop) ? "0" : "-1" })
          .on("click", CalendarMonthsMessage.PressedDay({ day }))
          .on("focus", CalendarMonthsMessage.FocusedDay({ day }))
          .on("blur", CalendarMonthsMessage.BlurredDay({ day }))
          .on("keydown", (payload) => {
            const move = moveOf(payload, props.rightToLeft)
            return move === undefined ? undefined : CalendarMonthsMessage.PressedKey({ day, move })
          }, { preventDefault: true })
        return sameShownDay(day, focused) ? button.onMount(FocusCalendarDay()) : button
      }),
      previous: step(-1),
      next: step(1),
      // A native select whose values `monthFor` turns into the first month to show.
      dropdown: p.part("select", (b, monthFor: (value: number) => DateTime.Utc) =>
        b.on("change", ({ value }) => CalendarMonthsMessage.RequestedMonth({ month: monthFor(Number(value)) })))
    }
  }
})

// --- text ---------------------------------------------------------------------

const formatters = new Map<string, Intl.DateTimeFormat>()

const formatterOf = (locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
  const key = `${locale} ${JSON.stringify(options)}`
  let formatter = formatters.get(key)
  if (formatter === undefined) {
    formatter = new Intl.DateTimeFormat(locale, { calendar: "gregory", ...options, timeZone: "UTC" })
    formatters.set(key, formatter)
  }
  return formatter
}

const ordinal = (day: number): string => {
  const last = day % 10
  const suffix = day >= 11 && day <= 13 ? "th" : last === 1 ? "st" : last === 2 ? "nd" : last === 3 ? "rd" : "th"
  return `${day}${suffix}`
}

interface LocaleText {
  /** The first day of the week, `0` for Sunday, and the day of January that is always in week 1. */
  readonly week: string
  /**
   * The names of the calendar's parts, in this order: today's date, a selected date, the month and the year dropdown,
   * the previous and the next month's button, the navigation, a week, the header of the weeks. `#` is the date or week.
   */
  readonly labels?: string
  // What the calendar shows where the browser's own names for the locale differ, separated by `|`, from January
  // and from Sunday.
  readonly months?: string
  readonly shortMonths?: string
  readonly weekdays?: string
  readonly shortWeekdays?: string
  /** How a whole date is put together, and the forms of its names inside one. */
  readonly date?: string
  readonly dateMonths?: string
  readonly dateWeekdays?: string
  /** The days of the month with their endings, where they aren't English. */
  readonly ordinals?: string
}

const yearFirstLanguages = new Set(["eu", "hu", "ja", "ko", "lt", "lv", "mn", "zh"])

/** The texts of a BCP 47 tag: its own, or its language's. Untranslated languages get English part names. */
const localeTextOf = (tag: string) => {
  const intl = new Intl.Locale(tag)
  const { region, script } = intl.maximize()
  const language = intl.language === "no" ? "nb" : intl.language
  const text = locales[intl.baseName] ?? locales[`${language}-${region}`] ?? locales[`${language}-${script}`] ??
    locales[language]
  const inRegion = intl.region === undefined || `${language}-${region}` in locales ||
    new Intl.Locale(language).maximize().region === region
  return {
    language,
    text,
    labels: (text?.labels ?? locales[language]?.labels ?? locales["en"]!.labels!).split("|"),
    // Another region of a language can start its week on another day.
    week: inRegion ? text?.week : undefined
  }
}

const textIn = (locale: string, numerals: string) => {
  const { labels, language, text } = localeTextOf(locale)
  const numbers = new Intl.NumberFormat("en-US", { numberingSystem: numerals })
  const digits = (written: string): string => written.replace(/\d/g, (digit) => numbers.format(Number(digit)))
  const format = (date: DateTime.Utc, options: Intl.DateTimeFormatOptions): string =>
    digits(formatterOf(locale, { ...options, numberingSystem: "latn" }).format(date.epochMilliseconds))
  const named = (names: string | undefined, index: number): string | undefined =>
    names === undefined ? undefined : digits(names.split("|")[index]!)
  const fullDate = { weekday: "long", year: "numeric", month: "long", day: "numeric" } as const
  const year = (date: DateTime.Utc) => digits(String(yearOf(date)))
  const month = (date: DateTime.Utc) => named(text?.months, monthOf(date)) ?? format(date, { month: "long" })
  const weekday = (date: DateTime.Utc) =>
    named(text?.weekdays, weekdayOf(date)) ?? format(date, { weekday: "long" })
  const longDate = (date: DateTime.Utc): string => {
    if (text?.date === undefined) return format(date, fullDate)
    const day = DateTime.getPartUtc(date, "day")
    const parts: Readonly<Record<string, string | undefined>> = {
      weekday: named(text.dateWeekdays, weekdayOf(date)) ?? weekday(date),
      month: named(text.dateMonths, monthOf(date)) ??
        formatterOf(locale, { ...fullDate, numberingSystem: "latn" })
          .formatToParts(date.epochMilliseconds)
          .find((part) => part.type === "month")?.value,
      monthName: month(date),
      day: digits(String(day)),
      day2: digits(String(day).padStart(2, "0")),
      ordinal: named(text.ordinals, day - 1) ?? digits(ordinal(day)),
      year: year(date)
    }
    return text.date.replace(/\{(\w+)\}/g, (_, name: string) => parts[name] ?? "")
  }
  const label = (index: number, content = ""): string => labels[index]!.replace("#", () => content)
  const yearFirst = yearFirstLanguages.has(language)
  return {
    yearFirst,
    year,
    digits,
    number: (value: number, length = 1) => digits(String(value).padStart(length, "0")),
    monthYear: (date: DateTime.Utc) =>
      yearFirst ? format(date, { month: "long", year: "numeric" }) : `${month(date)} ${year(date)}`,
    shortMonth: (date: DateTime.Utc) => named(text?.shortMonths, monthOf(date)) ?? format(date, { month: "short" }),
    weekday,
    // Two letters where the script has them ("Su", "di"), the locale's short name elsewhere.
    shortWeekday: (date: DateTime.Utc) => {
      const name = named(text?.shortWeekdays, weekdayOf(date))
      if (name !== undefined) return name
      const short = format(date, { weekday: "short" })
      return /^\p{Script=Latin}/u.test(short) ? Array.from(short).slice(0, 2).join("") : short
    },
    day: (date: DateTime.Utc, isToday: boolean, isSelected: boolean) => {
      const dated = isToday ? label(0, longDate(date)) : longDate(date)
      return isSelected ? label(1, dated) : dated
    },
    monthDropdown: label(2),
    yearDropdown: label(3),
    previous: label(4),
    next: label(5),
    navigation: label(6),
    week: (weekNumber: number) => label(7, String(weekNumber)),
    weekHeader: label(8)
  }
}

interface WeekInfo {
  readonly firstDay: number
  readonly minimalDays?: number | undefined
}

/** The locale's first day of the week, `0` for Sunday, and how many days its first week of a year has at least. */
const weekRulesOf = (locale: string): { readonly firstDay: WeekDay; readonly minimalDays: number } => {
  const { week } = localeTextOf(locale)
  if (week !== undefined) return { firstDay: Number(week[0]) as WeekDay, minimalDays: Number(week[1]) }
  const intl = new Intl.Locale(locale) as Intl.Locale & {
    readonly getWeekInfo?: (() => WeekInfo) | undefined
    readonly weekInfo?: WeekInfo | undefined
  }
  const info = intl.getWeekInfo?.() ?? intl.weekInfo ?? { firstDay: 7 }
  return {
    firstDay: (info.firstDay % 7) as WeekDay,
    // Where the browser doesn't tell: the ISO rule goes with weeks that start on Monday.
    minimalDays: info.minimalDays ?? (info.firstDay === 1 ? 4 : 1)
  }
}

/** The number of the week `date` is in, where week 1 is the first with `minimalDays` days in the year. */
const weekNumberOf = (date: DateTime.Utc, weekStartsOn: number, minimalDays: number): number => {
  const firstWeek = (year: number) => startOfWeek(addDays(monthDate(year, 0), minimalDays - 1), weekStartsOn)
  const week = startOfWeek(date, weekStartsOn)
  const year = yearOf(date)
  const start = daysBetween(date, firstWeek(year + 1)) >= 0
    ? firstWeek(year + 1)
    : daysBetween(date, firstWeek(year)) >= 0
    ? firstWeek(year)
    : firstWeek(year - 1)
  return daysBetween(week, start) / 7 + 1
}

// --- looks --------------------------------------------------------------------

const buttonClassNames =
  "relative flex size-(--cell-size) text-base sm:text-sm items-center justify-center rounded-lg text-foreground not-in-data-selected:hover:bg-accent disabled:pointer-events-none disabled:opacity-64 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"

const defaultClassNames = {
  button_next: buttonClassNames,
  button_previous: buttonClassNames,
  caption_label: "text-base sm:text-sm font-medium flex items-center gap-2 h-full",
  day: "size-(--cell-size) text-sm py-px",
  day_button: cn(
    buttonClassNames,
    "in-data-disabled:pointer-events-none in-[.range-middle]:rounded-none in-[.range-end:not(.range-start)]:rounded-s-none in-[.range-start:not(.range-end)]:rounded-e-none in-[.range-middle]:in-data-selected:bg-accent in-data-selected:bg-primary in-[.range-middle]:in-data-selected:text-foreground in-data-disabled:text-muted-foreground/72 in-data-outside:text-muted-foreground/72 in-data-selected:in-data-outside:text-primary-foreground in-data-selected:text-primary-foreground in-data-disabled:line-through outline-none in-[[data-selected]:not(.range-middle)]:transition-[border-radius,box-shadow] focus-visible:z-1 focus-visible:ring-[3px] focus-visible:ring-ring/50"
  ),
  dropdown: "absolute bg-popover inset-0 opacity-0",
  dropdown_root:
    "relative has-focus:border-ring has-focus:ring-ring/50 has-focus:ring-[3px] border border-input shadow-xs/5 rounded-lg px-[calc(--spacing(3)-1px)] h-9 sm:h-8 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-me-1",
  dropdowns:
    "w-full flex items-center text-base sm:text-sm justify-center h-(--cell-size) gap-1.5 *:[span]:font-medium",
  hidden: "invisible",
  month: "w-full",
  month_caption: "relative mx-(--cell-size) px-1 mb-1 flex h-(--cell-size) items-center justify-center z-2",
  months: "relative flex flex-col sm:flex-row gap-2",
  nav: "absolute top-0 flex w-full justify-between z-1",
  outside: "text-muted-foreground data-selected:bg-accent/50 data-selected:text-muted-foreground",
  range_end: "range-end",
  range_middle: "range-middle",
  range_start: "range-start",
  today:
    "*:after:pointer-events-none *:after:absolute *:after:bottom-1 *:after:start-1/2 *:after:z-1 *:after:size-[3px] *:after:-translate-x-1/2 *:after:rounded-full *:after:bg-primary [&[data-selected]:not(.range-middle)>*]:after:bg-background [&[data-disabled]>*]:after:bg-foreground/30",
  week_number: "size-(--cell-size) p-0 text-xs font-medium text-muted-foreground/72",
  weekday: "size-(--cell-size) p-0 text-xs font-medium text-muted-foreground/72"
} as const

// The parts and day states without a look of their own.
type PlainPart =
  | "root"
  | "chevron"
  | "footer"
  | "month_grid"
  | "months_dropdown"
  | "week"
  | "weeks"
  | "weekdays"
  | "week_number_header"
  | "years_dropdown"
  | "disabled"
  | "focused"
  | "selected"

const dayStates = {
  focused: true,
  disabled: true,
  hidden: true,
  outside: true,
  today: true,
  selected: true,
  range_start: true,
  range_end: true,
  range_middle: true
} as const

/** A part or a day state of the calendar that `classNames` can add classes to. */
export type CalendarPart = keyof typeof defaultClassNames | PlainPart

/** What is true of a day, under the names `classNames` styles it by, with your own `modifiers` beside them. */
export type CalendarModifiers = Readonly<Record<string, boolean>>

type ButtonBuilder<Msg> = ReturnType<Html.H<Msg>["button"]["attr"]>
type HeaderBuilder<Msg> = ReturnType<Html.H<Msg>["th"]["attr"]>

export interface CalendarDropdownOption {
  /** The month, `0` for January, or the year. */
  readonly value: number
  readonly label: string
  readonly disabled: boolean
}

export interface CalendarDropdownProps<Msg> {
  readonly kind: "month" | "year"
  readonly value: number
  readonly options: ReadonlyArray<CalendarDropdownOption>
  readonly disabled: boolean
  readonly ariaLabel: string
  /** The `onMonthChange` message for a picked option. */
  readonly onChange: (value: number) => Msg | undefined
}

export interface CalendarChevronProps {
  readonly orientation: "left" | "right" | "down"
  readonly class: string
  /** On a navigation button with no month left to go to. */
  readonly disabled: boolean
  /** The width and height a dropdown's icon should have. `undefined` in a navigation button. */
  readonly size: number | undefined
}

export interface CalendarDayButtonProps {
  readonly date: DateTime.Utc
  readonly modifiers: CalendarModifiers
  /** The day's text: chain it, or something around it, as the button's children. */
  readonly children: string
}

/** Draws a part of the calendar another way. Each returns what is rendered in the part's place. */
export interface CalendarComponents<Msg, R = never> {
  /** The icon of the navigation buttons (`"left"`, `"right"`) and the dropdowns (`"down"`). */
  readonly Chevron?: ((props: CalendarChevronProps) => View.Input<Msg, R>) | undefined
  /** A day's button: give it children, `button.children(props.children)`, and anything else it needs. */
  readonly DayButton?: ((button: ButtonBuilder<Msg>, props: CalendarDayButtonProps) => View.Input<Msg, R>) | undefined
  /**
   * The month or the year dropdown, such as a `Select`. Turn its pick into a message
   * with `props.onChange(value)`, and control `month` with that `onMonthChange` message.
   */
  readonly Dropdown?: ((props: CalendarDropdownProps<Msg>) => View.Input<Msg, R>) | undefined
  /** The row around the dropdowns. */
  readonly DropdownNav?:
    | ((props: { readonly class: string; readonly children: View.Children<Msg, R> }) => View.Input<Msg, R>)
    | undefined
  /** The header of a week's row with `showWeekNumber`: give it children. */
  readonly WeekNumber?:
    | ((
      header: HeaderBuilder<Msg>,
      props: { readonly weekNumber: number; readonly days: ReadonlyArray<DateTime.Utc>; readonly children: string }
    ) => View.Input<Msg, R>)
    | undefined
}

/** Texts the calendar shows, each replaceable. */
export interface CalendarFormatters {
  readonly formatCaption?: ((month: DateTime.Utc) => string) | undefined
  readonly formatDay?: ((date: DateTime.Utc) => string) | undefined
  readonly formatMonthDropdown?: ((month: DateTime.Utc) => string) | undefined
  readonly formatWeekNumber?: ((weekNumber: number) => string) | undefined
  readonly formatWeekNumberHeader?: (() => string) | undefined
  readonly formatWeekdayName?: ((date: DateTime.Utc) => string) | undefined
  readonly formatYearDropdown?: ((year: DateTime.Utc) => string) | undefined
}

/** Names the calendar gives its parts for screen readers, in the language of `locale` and each replaceable. */
export interface CalendarLabels {
  readonly labelDayButton?: ((date: DateTime.Utc, modifiers: CalendarModifiers) => string) | undefined
  readonly labelGrid?: ((month: DateTime.Utc) => string) | undefined
  readonly labelMonthDropdown?: (() => string) | undefined
  readonly labelNav?: (() => string) | undefined
  readonly labelNext?: ((month: DateTime.Utc | undefined) => string) | undefined
  readonly labelPrevious?: ((month: DateTime.Utc | undefined) => string) | undefined
  readonly labelWeekday?: ((date: DateTime.Utc) => string) | undefined
  readonly labelWeekNumber?: ((weekNumber: number) => string) | undefined
  readonly labelWeekNumberHeader?: (() => string) | undefined
  readonly labelYearDropdown?: (() => string) | undefined
}

export interface CalendarBaseOptions<Msg, R = never> {
  /** Tells two calendars drawn by one view apart. */
  readonly key?: string | undefined
  readonly class?: string | undefined
  /** Adds classes to the calendar's parts and day states, by name: `{ day_button: "rounded-full" }`. */
  readonly classNames?: { readonly [K in CalendarPart]?: string | undefined } | undefined
  /** More attributes for the calendar's own element, such as `id` or `aria-label`. */
  readonly attrs?: Readonly<Record<string, string | undefined>> | undefined
  readonly components?: CalendarComponents<Msg, R> | undefined
  readonly formatters?: CalendarFormatters | undefined
  readonly labels?: CalendarLabels | undefined
  /** The current day. Take it from `DateTime.nowInCurrentZone`, so it is the user's day and not UTC's. */
  readonly today: DateTime.DateTime
  /** The first shown month. Update it from `onMonthChange`. Left out, the calendar remembers it itself. */
  readonly month?: DateTime.DateTime | undefined
  /** The month a calendar without `month` starts at. `today`'s unless set. */
  readonly defaultMonth?: DateTime.DateTime | undefined
  /** The message for a move to another month, with its first day. */
  readonly onMonthChange?: ((month: DateTime.Utc) => Msg | undefined) | undefined
  /** How many months to show, 1 unless set. */
  readonly numberOfMonths?: number | undefined
  /** Moves by `numberOfMonths` instead of by one month. */
  readonly pagedNavigation?: boolean | undefined
  /** Shows the later month first. */
  readonly reverseMonths?: boolean | undefined
  /** The first and the last month that can be reached. Days outside them are hidden. */
  readonly startMonth?: DateTime.DateTime | undefined
  readonly endMonth?: DateTime.DateTime | undefined
  /** The title as text, or with dropdowns to pick the month, the year or both. `"label"` unless set. */
  readonly captionLayout?: "label" | "dropdown" | "dropdown-months" | "dropdown-years" | undefined
  /** Lists the latest year first in the dropdown. */
  readonly reverseYears?: boolean | undefined
  /** Puts the navigation buttons on either side of the caption, or after it, in the page's order. */
  readonly navLayout?: "around" | "after" | undefined
  readonly hideNavigation?: boolean | undefined
  readonly disableNavigation?: boolean | undefined
  readonly hideWeekdays?: boolean | undefined
  readonly showWeekNumber?: boolean | undefined
  /** Days of the months before and after, at the ends of the grid. Shown unless `false`. */
  readonly showOutsideDays?: boolean | undefined
  /** Always draws six weeks, so the height never changes. On unless `false`. */
  readonly fixedWeeks?: boolean | undefined
  /** `0` for Sunday to `6`. The locale's own first day unless set. */
  readonly weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined
  /** The day of January always in week 1, for `showWeekNumber`. The locale's own rule unless set. */
  readonly firstWeekContainsDate?: 1 | 4 | undefined
  /** Weeks start on Monday and are numbered by ISO 8601. */
  readonly ISOWeek?: boolean | undefined
  /** Days that can't be picked. */
  readonly disabled?: CalendarMatchers | undefined
  /** Days that aren't drawn. */
  readonly hidden?: CalendarMatchers | undefined
  /** Your own day states, by name, styled by `modifiersClassNames`. */
  readonly modifiers?: Readonly<Record<string, CalendarMatchers | undefined>> | undefined
  readonly modifiersClassNames?: Readonly<Record<string, string | undefined>> | undefined
  /** The message for a press on a day, sent after `onSelect`'s and also when the press changes no selection. */
  readonly onDayClick?: ((date: DateTime.Utc, modifiers: CalendarModifiers) => Msg | undefined) | undefined
  readonly onDayFocus?: ((date: DateTime.Utc, modifiers: CalendarModifiers) => Msg | undefined) | undefined
  readonly onDayBlur?: ((date: DateTime.Utc, modifiers: CalendarModifiers) => Msg | undefined) | undefined
  readonly onDayKeyDown?:
    | ((date: DateTime.Utc, modifiers: CalendarModifiers, key: Html.KeyPayload) => Msg | undefined)
    | undefined
  readonly onDayMouseEnter?: ((date: DateTime.Utc, modifiers: CalendarModifiers) => Msg | undefined) | undefined
  readonly onDayMouseLeave?: ((date: DateTime.Utc, modifiers: CalendarModifiers) => Msg | undefined) | undefined
  /** The message for a press on a navigation button, with the month it goes to. */
  readonly onNextClick?: ((month: DateTime.Utc) => Msg | undefined) | undefined
  readonly onPrevClick?: ((month: DateTime.Utc) => Msg | undefined) | undefined
  /** Moves focus to the selected day, or today, when the calendar appears. */
  readonly autoFocus?: boolean | undefined
  /**
   * A BCP 47 tag, `"en-US"` unless set: the language of every text and of every name read out, and the day
   * a week starts on. A language without a translation here gets its own dates with English names around them.
   */
  readonly locale?: string | undefined
  /** The digits to write numbers with, such as `"arab"`. `"latn"` unless set. */
  readonly numerals?: string | undefined
  readonly dir?: "ltr" | "rtl" | undefined
  /** What goes under the months, announced when it changes. */
  readonly footer?: View.Input<Msg, R> | undefined
}

export interface CalendarSingleOptions<Msg, R = never> extends CalendarBaseOptions<Msg, R> {
  readonly mode?: "single" | undefined
  readonly selected?: DateTime.DateTime | null | undefined
  /** The message for a pressed day: the date, or `null` when the selected day is pressed again. */
  readonly onSelect?: ((selected: DateTime.Utc | null, date: DateTime.Utc) => Msg | undefined) | undefined
  /** Keeps a day selected: pressing the selected day again changes nothing. */
  readonly required?: boolean | undefined
}

export interface CalendarMultipleOptions<Msg, R = never> extends CalendarBaseOptions<Msg, R> {
  readonly mode: "multiple"
  readonly selected?: ReadonlyArray<DateTime.DateTime> | null | undefined
  readonly onSelect?: ((selected: ReadonlyArray<DateTime.Utc>, date: DateTime.Utc) => Msg | undefined) | undefined
  /** Keeps at least one day selected. */
  readonly required?: boolean | undefined
  /** The fewest and the most days that can be selected. A press past `max` starts over. */
  readonly min?: number | undefined
  readonly max?: number | undefined
}

export interface CalendarRangeOptions<Msg, R = never> extends CalendarBaseOptions<Msg, R> {
  readonly mode: "range"
  readonly selected?: CalendarDateRangeInput | null | undefined
  readonly onSelect?: ((selected: CalendarDateRange | null, date: DateTime.Utc) => Msg | undefined) | undefined
  /** Keeps a range selected. */
  readonly required?: boolean | undefined
  /** The shortest and the longest range, in nights: `min: 1` asks for two days. */
  readonly min?: number | undefined
  readonly max?: number | undefined
  /** Starts over from the pressed day when the range would hold a disabled day. */
  readonly excludeDisabled?: boolean | undefined
  /** A press after a finished range starts a new one, instead of moving its nearest end. */
  readonly resetOnSelect?: boolean | undefined
}

export type CalendarOptions<Msg, R = never> =
  | CalendarSingleOptions<Msg, R>
  | CalendarMultipleOptions<Msg, R>
  | CalendarRangeOptions<Msg, R>

// Read out, not seen: the shown month next to the dropdowns.
const visuallyHidden =
  "border: 0px; clip: rect(0px, 0px, 0px, 0px); height: 1px; margin: -1px; overflow: hidden; padding: 0px; position: absolute; width: 1px; white-space: nowrap; overflow-wrap: normal;"

const flag = (value: boolean): "true" | undefined => value ? "true" : undefined

/**
 * A calendar to pick a day, several days (`mode: "multiple"`) or a range
 * (`mode: "range"`) from. Keep the selection in your Model and take the next one
 * from `onSelect`:
 * `Calendar(h, { today, selected: model.date, onSelect: (date) => PickedDate({ date }) })`.
 *
 * Every date goes in as any `DateTime` and comes out as midnight UTC of its day,
 * so a time zone is the zone of the `DateTime`s you pass. The selection is always
 * yours to keep: without `onSelect` a press selects nothing.
 *
 * The arrow keys move by a day and a week, with Shift by a month and a year;
 * Page Up and Page Down move by a month, with Shift by a year; Home and End go to
 * the ends of the week. They pass over days that can't be pressed.
 *
 * `id`, `title`, `role`, `style` and ARIA attributes of the calendar's element go
 * in `attrs`. A change of month isn't animated, and there are no broadcast
 * calendar weeks.
 */
export const Calendar = <Msg, R = never>(h: Html.H<Msg>, options: CalendarOptions<Msg, R>) => {
  const mode = options.mode ?? "single"
  const locale = options.locale ?? "en-US"
  const captionLayout = options.captionLayout ?? "label"
  const numberOfMonths = Math.max(1, Math.floor(options.numberOfMonths ?? 1))
  const today = toDay(options.today)
  const navLayout = options.navLayout
  const showNavigation = options.hideNavigation !== true
  const disableNavigation = options.disableNavigation === true
  const { formatters = {}, labels = {}, components = {} } = options
  const text = textIn(locale, options.numerals ?? "latn")

  const classOf = (part: CalendarPart): string => {
    const own = options.classNames?.[part]
    const base = (defaultClassNames as Partial<Record<CalendarPart, string>>)[part]
    return base === undefined ? own ?? `rdp-${part}` : own ? cn(base, own) : base
  }
  const classAttr = (part: CalendarPart): string | undefined => classOf(part) || undefined

  const hasYearDropdown = captionLayout === "dropdown" || captionLayout === "dropdown-years"
  const startMonth = options.startMonth !== undefined
    ? startOfMonth(options.startMonth)
    : hasYearDropdown
    ? monthDate(yearOf(today) - 100, 0)
    : null
  const endMonth = options.endMonth !== undefined
    ? startOfMonth(options.endMonth)
    : hasYearDropdown
    ? monthDate(yearOf(today), 11)
    : null
  const lastDay = endMonth === null ? null : addDays(addMonths(endMonth, 1), -1)

  const isDisabled = matcherOf(options.disabled)
  const matchesHidden = matcherOf(options.hidden)
  const isHidden = (date: DateTime.Utc, outside: boolean): boolean =>
    matchesHidden(date) ||
    (startMonth !== null && daysBetween(startMonth, date) > 0) ||
    (lastDay !== null && daysBetween(date, lastDay) > 0) ||
    (outside && options.showOutsideDays === false)
  const custom = Object.entries(options.modifiers ?? {})
    .map(([name, matchers]) => [name, matcherOf(matchers)] as const)
  const selection = selectionOf(options, isDisabled)

  const modifiersOf = (date: DateTime.Utc, outside: boolean, focused: boolean): CalendarModifiers => {
    const range = selection.range?.to == null ? null : selection.range
    const own = Object.fromEntries(custom.map(([name, matches]) => [name, matches(date)]))
    // The order the states' classes are written in.
    return {
      focused,
      disabled: isDisabled(date),
      hidden: isHidden(date, outside),
      outside,
      today: sameDay(date, today),
      ...own,
      selected: selection.isSelected(date) || own["selected"] === true,
      range_start: range !== null && sameDay(date, range.from),
      range_end: range !== null && sameDay(date, range.to!),
      range_middle: range !== null && rangeIncludes(range, date, true)
    }
  }

  const dayClass = (modifiers: CalendarModifiers): string =>
    [
      classOf("day"),
      ...Object.keys(modifiers)
        .filter((name) => modifiers[name] === true)
        .map((name) =>
          options.modifiersClassNames?.[name] ||
          (name in dayStates ? classOf(name as CalendarPart) : options.classNames?.[name as CalendarPart])
        )
    ].filter((part) => part !== undefined && part !== "").join(" ")

  const chevron = (orientation: "left" | "right" | "down", disabled = false): View.Input<Msg, R> => {
    const className = classOf("chevron")
    if (components.Chevron !== undefined) {
      const size = orientation === "down" ? 18 : undefined
      return components.Chevron({ orientation, class: className, disabled, size })
    }
    if (orientation === "down") {
      return ChevronsUpDownIcon(h, { class: className }).attrs({ width: "18", height: "18" })
    }
    const draw = orientation === "left" ? ChevronLeftIcon : ChevronRightIcon
    const icon = draw(h, { class: cn(className, "rtl:rotate-180") })
    // Not an attribute SVG knows, but one a selector can use.
    return disabled ? icon.attrs({ disabled: "" } as object) : icon
  }

  const captionText = formatters.formatCaption ?? text.monthYear
  const monthText = formatters.formatMonthDropdown ?? text.shortMonth
  const yearText = formatters.formatYearDropdown ?? text.year
  const dayText = formatters.formatDay ?? ((date: DateTime.Utc) => text.number(DateTime.getPartUtc(date, "day")))
  const weekText = formatters.formatWeekNumber ?? ((week: number) => text.number(week, 2))
  const dayLabel = labels.labelDayButton ?? ((date: DateTime.Utc, modifiers: CalendarModifiers) =>
    text.day(date, modifiers["today"] === true, modifiers["selected"] === true))

  const { firstDay, minimalDays } = weekRulesOf(locale)
  const weekStartsOn = options.ISOWeek === true ? 1 : options.weekStartsOn ?? firstDay
  const weekMinimalDays = options.ISOWeek === true ? 4 : options.firstWeekContainsDate ?? minimalDays

  return CalendarMonths(h, {
    key: options.key,
    props: {
      month: options.month,
      defaultMonth: options.defaultMonth,
      today,
      startMonth,
      endMonth,
      numberOfMonths,
      pagedNavigation: options.pagedNavigation === true,
      disableNavigation,
      days: { isDisabled, isHidden: matchesHidden, isSelected: selection.isSelected },
      weekStartsOn,
      fixedWeeks: options.fixedWeeks !== false,
      reverseMonths: options.reverseMonths === true,
      rightToLeft: options.dir === "rtl",
      autoFocus: options.autoFocus === true
    },
    onEmit: {
      Picked: ({ date }) => selection.select(date),
      ChangedMonth: ({ month }) => options.onMonthChange?.(month)
    },
    view: (calendar) => {
      const { months } = calendar

      const stepButton = (direction: "previous" | "next", orientation: "left" | "right") => {
        const { button, target } = calendar[direction]
        const label = direction === "previous"
          ? labels.labelPrevious?.(target) ?? text.previous
          : labels.labelNext?.(target) ?? text.next
        const onClick = direction === "previous" ? options.onPrevClick : options.onNextClick
        const element = target === undefined || onClick === undefined
          ? h.button
          : h.button.on("click", () => onClick(target))
        return button(element).attrs({
          type: "button",
          class: classAttr(direction === "previous" ? "button_previous" : "button_next"),
          // Focus stays on a button that ran out of months.
          tabindex: target === undefined ? "-1" : undefined,
          "aria-disabled": flag(target === undefined),
          "aria-label": label
        }).children(chevron(orientation, target === undefined))
      }
      const nav = () =>
        h.nav.attrs({ class: classAttr("nav"), "aria-label": labels.labelNav?.() ?? text.navigation }).children(
          stepButton("previous", "left"),
          stepButton("next", "right")
        )

      const dropdown = (kind: "month" | "year", month: DateTime.Utc, offset: number): View.Input<Msg, R> => {
        const inMonth = (value: number) =>
          addMonths(kind === "month" ? monthDate(yearOf(month), value) : monthDate(value, monthOf(month)), -offset)
        const value = kind === "month" ? monthOf(month) : yearOf(month)
        const choices = kind === "month"
          ? Array.from({ length: 12 }, (_, index) => {
            const choice = monthDate(yearOf(month), index)
            return {
              value: index,
              label: monthText(choice),
              disabled: (startMonth !== null && monthsBetween(choice, startMonth) < 0) ||
                (endMonth !== null && monthsBetween(endMonth, choice) < 0)
            }
          })
          : startMonth === null || endMonth === null
          ? []
          : Array.from({ length: Math.max(0, yearOf(endMonth) - yearOf(startMonth) + 1) }, (_, index) => {
            const year = yearOf(startMonth) + index
            return { value: year, label: yearText(monthDate(year, 0)), disabled: false }
          })
        if (kind === "year" && options.reverseYears === true) choices.reverse()
        const ariaLabel = kind === "month"
          ? labels.labelMonthDropdown?.() ?? text.monthDropdown
          : labels.labelYearDropdown?.() ?? text.yearDropdown
        if (components.Dropdown !== undefined) {
          return components.Dropdown({
            kind,
            value,
            options: choices,
            disabled: disableNavigation,
            ariaLabel,
            onChange: (picked) =>
              disableNavigation
                ? undefined
                : options.onMonthChange?.(reachableMonth(inMonth(picked), { startMonth, endMonth }))
          })
        }
        return h.span
          .attrs({ class: classAttr("dropdown_root"), "data-disabled": String(disableNavigation) })
          .children(
            calendar.dropdown(h.select, inMonth)
              .attrs({
                class: `${classOf("dropdown")} ${classOf(kind === "month" ? "months_dropdown" : "years_dropdown")}`.trim(),
                "aria-label": ariaLabel
              })
              .disabled(disableNavigation)
              .value(String(value))
              .children(
                choices.map((choice) =>
                  h.option.attr("value", String(choice.value)).disabled(choice.disabled).children(choice.label)
                )
              ),
            h.span.attrs({ class: classAttr("caption_label"), "aria-hidden": "true" }).children(
              choices.find((choice) => choice.value === value)?.label,
              chevron("down")
            )
          )
      }

      const caption = (month: DateTime.Utc, offset: number) => {
        const status = h.span.attrs({ role: "status", "aria-live": "polite" })
        if (captionLayout === "label") {
          return status.attr("class", classAttr("caption_label")).children(captionText(month))
        }
        const monthControl = captionLayout === "dropdown-years"
          ? h.span.children(monthText(month))
          : dropdown("month", month, offset)
        const yearControl = captionLayout === "dropdown-months"
          ? h.span.children(yearText(month))
          : dropdown("year", month, offset)
        const children = [
          ...[text.yearFirst ? [yearControl, monthControl] : [monthControl, yearControl]].flat(2),
          status.attr("style", visuallyHidden).children(captionText(month))
        ] as View.Children<Msg, R>
        return components.DropdownNav !== undefined
          ? components.DropdownNav({ class: classOf("dropdowns"), children })
          : h.div.attr("class", classAttr("dropdowns")).children(children)
      }

      const dayButton = (date: DateTime.Utc, modifiers: CalendarModifiers) => {
        const disabled = modifiers["disabled"] === true
        const focused = modifiers["focused"] === true
        let button = h.button.attrs({
          class: classAttr("day_button"),
          "aria-label": dayLabel(date, modifiers),
          // A day that is disabled while it has focus keeps it.
          "aria-disabled": flag(disabled && focused)
        }).disabled(disabled && !focused)
        const { onDayBlur, onDayClick, onDayFocus, onDayKeyDown, onDayMouseEnter, onDayMouseLeave } = options
        if (onDayClick !== undefined && !disabled) button = button.on("click", () => onDayClick(date, modifiers))
        if (onDayFocus !== undefined) button = button.on("focus", () => onDayFocus(date, modifiers))
        if (onDayBlur !== undefined) button = button.on("blur", () => onDayBlur(date, modifiers))
        if (onDayKeyDown !== undefined) button = button.on("keydown", (key) => onDayKeyDown(date, modifiers, key))
        if (onDayMouseEnter !== undefined) {
          button = button.on("pointerenter", ({ pointerType }) =>
            pointerType === "touch" ? undefined : onDayMouseEnter(date, modifiers))
        }
        if (onDayMouseLeave !== undefined) {
          button = button.on("pointerleave", ({ pointerType }) =>
            pointerType === "touch" ? undefined : onDayMouseLeave(date, modifiers))
        }
        return button
      }

      const day = (month: DateTime.Utc, date: DateTime.Utc) => {
        const outside = monthsBetween(date, month) !== 0
        const label = dayText(date)
        const isoDate = DateTime.formatIsoDateUtc(date)
        // A week two months share keeps its row from one month to the next, and its days' buttons don't: one that had
        // focus must not lose it as a day of the new month.
        const cell = h.td.key(`${isoDate} ${DateTime.formatIsoDateUtc(month)}`)
        const modifiers = modifiersOf(date, outside, calendar.isFocused({ date, month }))
        const button = calendar.day(dayButton(date, modifiers), { date, month })
        const hidden = modifiers["hidden"] === true
        const selected = flag(modifiers["selected"] === true)
        return cell
          .attrs({
            class: dayClass(hidden ? { ...modifiers, focused: false } : modifiers) || undefined,
            role: "gridcell",
            "aria-selected": selected,
            "data-day": text.digits(isoDate),
            "data-month": outside ? text.digits(isoDate.slice(0, -3)) : undefined,
            "data-selected": selected,
            "data-disabled": flag(modifiers["disabled"] === true),
            "data-hidden": flag(hidden),
            "data-outside": flag(outside),
            "data-focused": flag(!hidden && modifiers["focused"] === true),
            "data-today": flag(modifiers["today"] === true)
          })
          .children(
            hidden
              ? undefined
              : components.DayButton !== undefined
              ? components.DayButton(button, { date, modifiers, children: label })
              : button.children(label)
          )
      }

      const weekHeader = (week: ReadonlyArray<DateTime.Utc>) => {
        const weekNumber = weekNumberOf(week[0]!, weekStartsOn, weekMinimalDays)
        const header = h.th.attrs({
          class: classAttr("week_number"),
          "aria-label": labels.labelWeekNumber?.(weekNumber) ?? text.week(weekNumber),
          scope: "row",
          role: "rowheader"
        })
        const children = weekText(weekNumber)
        return components.WeekNumber?.(header, { weekNumber, days: week, children }) ?? header.children(children)
      }

      return h.div.attrs({
        class: [
          classOf("root"),
          cn("w-fit [--cell-size:--spacing(10)] sm:[--cell-size:--spacing(9)]", options.class)
        ].filter((part) => part !== "").join(" "),
        dir: options.dir,
        lang: locale,
        "data-mode": mode,
        "data-required": options.required === undefined ? undefined : String(options.required),
        "data-multiple-months": flag(numberOfMonths > 1),
        "data-week-numbers": flag(options.showWeekNumber === true),
        "data-nav-layout": navLayout,
        "data-slot": "calendar",
        ...options.attrs
      }).children(
        h.div.attr("class", classAttr("months")).children(
          showNavigation && navLayout === undefined && nav(),
          months.map((part, index) =>
            h.div.key(String(index)).attr("class", classAttr("month")).children(
              showNavigation && navLayout === "around" && index === 0 &&
                stepButton("previous", options.dir === "rtl" ? "right" : "left"),
              h.div.attr("class", classAttr("month_caption")).children(
                caption(part.month, options.reverseMonths === true ? months.length - 1 - index : index)
              ),
              showNavigation && navLayout === "around" && index === numberOfMonths - 1 &&
                stepButton("next", options.dir === "rtl" ? "left" : "right"),
              showNavigation && navLayout === "after" && index === numberOfMonths - 1 && nav(),
              h.table.attrs({
                class: classAttr("month_grid"),
                role: "grid",
                "aria-multiselectable": mode === "single" ? "false" : "true",
                "aria-label": (labels.labelGrid?.(part.month) ?? text.monthYear(part.month)) || undefined
              }).children(
                options.hideWeekdays !== true &&
                  h.thead.attr("aria-hidden", "true").children(
                    h.tr.attr("class", classAttr("weekdays")).children(
                      options.showWeekNumber === true &&
                        h.th.attrs({
                          class: classAttr("week_number_header"),
                          "aria-label": labels.labelWeekNumberHeader?.() ?? text.weekHeader,
                          scope: "col"
                        }).children(formatters.formatWeekNumberHeader?.()),
                      part.weeks[0]!.map((date) =>
                        h.th.attrs({
                          class: classAttr("weekday"),
                          "aria-label": labels.labelWeekday?.(date) ?? text.weekday(date),
                          scope: "col"
                        }).children(formatters.formatWeekdayName?.(date) ?? text.shortWeekday(date))
                      )
                    )
                  ),
                h.tbody.attr("class", classAttr("weeks")).children(
                  part.weeks.map((week) =>
                    h.tr.key(DateTime.formatIsoDateUtc(week[0]!)).attr("class", classAttr("week")).children(
                      options.showWeekNumber === true && weekHeader(week),
                      week.map((date) => day(part.month, date))
                    )
                  )
                )
              )
            )
          )
        ),
        options.footer !== undefined && options.footer !== null && options.footer !== false &&
          h.div.attrs({ class: classAttr("footer"), role: "status", "aria-live": "polite" }).children(options.footer)
      )
    }
  })
}

// --- languages ----------------------------------------------------------------

const locales: Readonly<Record<string, LocaleText>> = {
  af: {
    week: "01",
    labels: "Vandag, #|#, gekies|Kies die maand|Kies die jaar|Gaan na vorige maand|Gaan na volgende maand|Navigasiebalk|Week #|Weeknommer",
    shortMonths: "Jan|Feb|Mrt|Apr|Mei|Jun|Jul|Aug|Sep|Okt|Nov|Des",
    date: "{weekday}, {day} {monthName} {year}"
  },
  ar: {
    week: "61",
    labels: "اليوم، #|#، محدد|اختر الشهر|اختر السنة|اذهب إلى الشهر السابق|اذهب إلى الشهر التالي|شريط التنقل|الأسبوع #|رقم الأسبوع",
    shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت"
  },
  "ar-DZ": {
    week: "01",
    shortMonths: "جانـ|فيفـ|مارس|أفريل|مايـ|جوانـ|جويـ|أوت|سبتـ|أكتـ|نوفـ|ديسـ",
    shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت",
    date: "{weekday}, {monthName} {ordinal}, {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  "ar-EG": {
    week: "01",
    shortMonths: "ينا|فبر|مارس|أبريل|مايو|يونـ|يولـ|أغسـ|سبتـ|أكتـ|نوفـ|ديسـ",
    shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت"
  },
  "ar-MA": {
    week: "11",
    shortMonths: "ينا|فبر|مارس|أبريل|ماي|يونـ|يولـ|غشت|شتنـ|أكتـ|نونـ|دجنـ",
    weekdays: "الأحد|الإثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت",
    shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت",
    date: "{weekday}, {monthName} {ordinal}, {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  "ar-SA": {
    week: "01",
    shortMonths: "ينا|فبر|مارس|أبريل|مايو|يونـ|يولـ|أغسـ|سبتـ|أكتـ|نوفـ|ديسـ",
    shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت",
    date: "{weekday}, {monthName} {ordinal}, {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  "ar-TN": {
    week: "11",
    shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت"
  },
  az: {
    week: "11",
    labels: "Bu gün, #|#, seçilmiş|Ayı seçin|İli seçin|Əvvəlki aya keç|Növbəti aya keç|Naviqasiya paneli|Həftə #|Həftə nömrəsi",
    months: "Yanvar|Fevral|Mart|Aprel|May|İyun|İyul|Avqust|Sentyabr|Oktyabr|Noyabr|Dekabr",
    shortMonths: "Yan|Fev|Mar|Apr|May|İyun|İyul|Avq|Sen|Okt|Noy|Dek",
    weekdays: "Bazar|Bazar ertəsi|Çərşənbə axşamı|Çərşənbə|Cümə axşamı|Cümə|Şənbə",
    shortWeekdays: "B.|B.e|Ç.a|Ç.|C.a|C.|Ş.",
    date: "{weekday}, {ordinal} {monthName} {year} il",
    ordinals: "1-inci|2-nci|3-üncü|4-üncü|5-inci|6-ncı|7-nci|8-inci|9-uncu|10-uncu|11-inci|12-nci|13-üncü|14-üncü|15-inci|16-ncı|17-nci|18-inci|19-uncu|20-nci|21-inci|22-nci|23-üncü|24-üncü|25-inci|26-ncı|27-nci|28-inci|29-uncu|30-uncu|31-inci"
  },
  be: {
    week: "11",
    labels: "Сёння, #|#, абрана|Абярыце месяц|Абярыце год|Перайсці да папярэдняга месяца|Перайсці да наступнага месяца|Панэль навігацыі|Тыдзень #|Нумар тыдня",
    months: "студзень|люты|сакавік|красавік|май|чэрвень|ліпень|жнівень|верасень|кастрычнік|лістапад|снежань",
    shortMonths: "студз.|лют.|сак.|крас.|май|чэрв.|ліп.|жн.|вер.|кастр.|ліст.|снеж.",
    weekdays: "нядзеля|панядзелак|аўторак|серада|чацвер|пятніца|субота",
    shortWeekdays: "нд|пн|аў|ср|чц|пт|сб",
    date: "{weekday}, {day} {month} {year} г.",
    dateMonths: "студзеня|лютага|сакавіка|красавіка|мая|чэрвеня|ліпеня|жніўня|верасня|кастрычніка|лістапада|снежня"
  },
  "be-tarask": {
    week: "11",
    labels: "Сёньня, #|#, абрана|Выберыце месяц|Выберыце год|Перайсьці да папярэдняга месяца|Перайсьці да наступнага месяца|Панэль навігацыі|Тыдзень #|Нумар тыдня",
    months: "студзень|люты|сакавік|красавік|травень|чэрвень|ліпень|жнівень|верасень|кастрычнік|лістапад|сьнежань",
    shortMonths: "студз.|лют.|сак.|крас.|трав.|чэрв.|ліп.|жн.|вер.|кастр.|ліст.|сьнеж.",
    weekdays: "нядзеля|панядзелак|аўторак|серада|чацьвер|пятніца|субота",
    shortWeekdays: "нд|пн|аў|ср|чц|пт|сб",
    date: "{weekday}, {day} {month} {year} г.",
    dateMonths: "студзеня|лютага|сакавіка|красавіка|траўня|чэрвеня|ліпеня|жніўня|верасня|кастрычніка|лістапада|сьнежня"
  },
  bg: {
    week: "11",
    labels: "Днес, #|#, избрано|Изберете месец|Изберете година|Към предишния месец|Към следващия месец|Лента за навигация|Седмица #|Номер на седмица",
    shortMonths: "яну|фев|мар|апр|май|юни|юли|авг|сеп|окт|ное|дек",
    date: "{weekday}, {day2} {monthName} {year}"
  },
  bn: {
    week: "01",
    labels: "আজ, #|#, নির্বাচিত|মাস নির্বাচন করুন|বছর নির্বাচন করুন|পূর্ববর্তী মাসে যান|পরবর্তী মাসে যান|নেভিগেশন বার|সপ্তাহ #|সপ্তাহ নম্বর",
    months: "জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর",
    shortMonths: "জানু|ফেব্রু|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্ট|অক্টো|নভে|ডিসে",
    weekdays: "রবিবার|সোমবার|মঙ্গলবার|বুধবার|বৃহস্পতিবার |শুক্রবার|শনিবার",
    shortWeekdays: "রবি|সোম|মঙ্গল|বুধ|বৃহ|শুক্র|শনি",
    date: "{weekday}, {monthName} {ordinal}, {year}",
    ordinals: "১লা|২রা|৩রা|৪ঠা|৫ই|৬ই|৭ই|৮ই|৯ই|১০ই|১১ই|১২ই|১৩ই|১৪ই|১৫ই|১৬ই|১৭ই|১৮ই|১৯শে|২০শে|২১শে|২২শে|২৩শে|২৪শে|২৫শে|২৬শে|২৭শে|২৮শে|২৯শে|৩০শে|৩১শে"
  },
  bs: {
    week: "14",
    labels: "Danas, #|#, odabrano|Odaberite mjesec|Odaberite godinu|Idi na prethodni mjesec|Idi na sljedeći mjesec|Navigacijska traka|Sedmica #|Broj sedmice",
    months: "januar|februar|mart|april|maj|juni|juli|avgust|septembar|oktobar|novembar|decembar",
    shortMonths: "jan|feb|mar|apr|maj|jun|jul|avg|sep|okt|nov|dec",
    weekdays: "nedjelja|ponedjeljak|utorak|srijeda|četvrtak|petak|subota",
    shortWeekdays: "ned|pon|uto|sre|čet|pet|sub",
    date: "{weekday}, {ordinal} {monthName} {year}.",
    ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
  },
  ca: {
    week: "14",
    labels: "Avui, #|#, seleccionat|Tria el mes|Tria l'any|Ves al mes anterior|Ves al mes següent|Barra de navegació|Setmana #|Número de setmana",
    shortWeekdays: "dg.|dl.|dt.|dm.|dj.|dv.|ds.",
    date: "{weekday}, {day} de {monthName} {year}"
  },
  ckb: {
    week: "01",
    labels: "ئەمڕۆ، #|#، هەڵبژێرا|مانگ هەڵبژێرە|ساڵ هەڵبژێرە|بڕۆ بۆ مانگی پێشوو|بڕۆ بۆ مانگی داهاتوو|شریتی ڕاڕەوێژ|هەفتە #|ژمارەی هەفتە",
    months: "کانوونی دووەم|شوبات|ئادار|نیسان|مایس|حوزەیران|تەمموز|ئاب|ئەیلول|تشرینی یەکەم|تشرینی دووەم|کانوونی یەکەم",
    shortMonths: "کان-دوو|شوب|ئاد|نیس|مایس|حوز|تەم|ئاب|ئەل|تش-یەک|تش-دوو|کان-یەک",
    weekdays: "یەک شەمە|دوو شەمە|سێ شەمە|چوار شەمە|پێنج شەمە|هەینی|شەمە",
    shortWeekdays: "یە-شە|دوو-شە|سێ-شە|چو-شە|پێ-شە|هەی|شە",
    date: "{weekday}, {monthName} {ordinal}, {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  cs: {
    week: "14",
    labels: "Dnes, #|#, vybráno|Vyberte měsíc|Vyberte rok|Přejít na předchozí měsíc|Přejít na další měsíc|Navigační panel|Týden #|Číslo týdne",
    date: "{weekday}, {ordinal} {month} {year}",
    ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
  },
  cy: {
    week: "01",
    labels: "Heddiw, #|#, wedi'i ddewis|Dewiswch y mis|Dewiswch y flwyddyn|Ewch i'r mis blaenorol|Ewch i'r mis nesaf|Bar llywio|Wythnos #|Rhif yr wythnos",
    months: "Ionawr|Chwefror|Mawrth|Ebrill|Mai|Mehefin|Gorffennaf|Awst|Medi|Hydref|Tachwedd|Rhagfyr",
    shortMonths: "Ion|Chwe|Maw|Ebr|Mai|Meh|Gor|Aws|Med|Hyd|Tach|Rhag",
    weekdays: "dydd Sul|dydd Llun|dydd Mawrth|dydd Mercher|dydd Iau|dydd Gwener|dydd Sadwrn",
    shortWeekdays: "Su|Ll|Ma|Me|Ia|Gw|Sa",
    date: "{weekday}, {day} {monthName} {year}"
  },
  da: {
    week: "14",
    labels: "I dag, #|#, valgt|Vælg måned|Vælg år|Gå til forrige måned|Gå til næste måned|Navigationslinje|Uge #|Ugenummer"
  },
  de: {
    week: "14",
    labels: "Heute, #|#, ausgewählt|Monat auswählen|Jahr auswählen|Zum vorherigen Monat|Zum nächsten Monat|Navigationsleiste|Woche #|Wochennummer"
  },
  "de-AT": {
    week: "14"
  },
  el: {
    week: "14",
    labels: "Σήμερα, #|#, επιλεγμένο|Επιλέξτε μήνα|Επιλέξτε έτος|Μετάβαση στον προηγούμενο μήνα|Μετάβαση στον επόμενο μήνα|Γραμμή πλοήγησης|Εβδομάδα #|Αριθμός εβδομάδας",
    months: "Ιανουάριος|Φεβρουάριος|Μάρτιος|Απρίλιος|Μάιος|Ιούνιος|Ιούλιος|Αύγουστος|Σεπτέμβριος|Οκτώβριος|Νοέμβριος|Δεκέμβριος",
    shortMonths: "Ιαν|Φεβ|Μάρ|Απρ|Μάι|Ιούν|Ιούλ|Αύγ|Σεπ|Οκτ|Νοέ|Δεκ",
    shortWeekdays: "Κυ|Δε|Τρ|Τε|Πέ|Πα|Σά",
    date: "{weekday}, {day} {month} {year}"
  },
  en: {
    week: "01",
    labels: "Today, #|#, selected|Choose the Month|Choose the Year|Go to the Previous Month|Go to the Next Month|Navigation bar|Week #|Week Number",
    date: "{weekday}, {monthName} {ordinal}, {year}"
  },
  "en-AU": {
    week: "14",
    shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec",
    date: "{weekday}, {day} {monthName} {year}"
  },
  "en-CA": {
    week: "01",
    date: "{weekday}, {monthName} {ordinal}, {year}"
  },
  "en-GB": {
    week: "14",
    shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec"
  },
  "en-IE": {
    week: "14",
    shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec",
    date: "{weekday}, {day} {monthName} {year}"
  },
  "en-IN": {
    week: "14",
    shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec"
  },
  "en-NZ": {
    week: "14",
    shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec"
  },
  "en-ZA": {
    week: "01",
    shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec",
    date: "{weekday}, {day2} {monthName} {year}"
  },
  eo: {
    week: "14",
    labels: "Hodiaŭ, #|#, elektita|Elektu la monaton|Elektu la jaron|Iru al la antaŭa monato|Iru al la sekva monato|Naviga breto|Semajno #|Semajna numero",
    months: "januaro|februaro|marto|aprilo|majo|junio|julio|aŭgusto|septembro|oktobro|novembro|decembro",
    shortMonths: "jan|feb|mar|apr|maj|jun|jul|aŭg|sep|okt|nov|dec",
    weekdays: "dimanĉo|lundo|mardo|merkredo|ĵaŭdo|vendredo|sabato",
    shortWeekdays: "di|lu|ma|me|ĵa|ve|sa",
    date: "{weekday}, {ordinal} de {monthName} {year}",
    ordinals: "1-a|2-a|3-a|4-a|5-a|6-a|7-a|8-a|9-a|10-a|11-a|12-a|13-a|14-a|15-a|16-a|17-a|18-a|19-a|20-a|21-a|22-a|23-a|24-a|25-a|26-a|27-a|28-a|29-a|30-a|31-a"
  },
  es: {
    week: "11",
    labels: "Hoy, #|#, seleccionado|Elegir el mes|Elegir el año|Ir al mes anterior|Ir al mes siguiente|Barra de navegación|Semana #|Número de semana",
    shortMonths: "ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic"
  },
  et: {
    week: "14",
    labels: "Täna, #|#, valitud|Vali kuu|Vali aasta|Mine eelmisele kuule|Mine järgmisele kuule|Navigeerimisriba|Nädal #|Nädala number"
  },
  eu: {
    week: "11",
    labels: "Gaur, #|#, hautatua|Hautatu hilabetea|Hautatu urtea|Joan aurreko hilabetera|Joan hurrengo hilabetera|Nabigazio barra|Astea #|Aste zenbakia",
    months: "urtarrila|otsaila|martxoa|apirila|maiatza|ekaina|uztaila|abuztua|iraila|urria|azaroa|abendua",
    shortMonths: "urt|ots|mar|api|mai|eka|uzt|abu|ira|urr|aza|abe",
    weekdays: "igandea|astelehena|asteartea|asteazkena|osteguna|ostirala|larunbata",
    shortWeekdays: "ig|al|as|az|og|or|lr",
    date: "{weekday}, {year}ko {monthName}ren {day}a {year}ren"
  },
  fa: {
    week: "61",
    labels: "امروز، #|#، انتخاب شده|ماه را انتخاب کنید|سال را انتخاب کنید|رفتن به ماه قبل|رفتن به ماه بعد|نوار ناوبری|هفته #|شماره هفته",
    months: "ژانویه|فوریه|مارس|آپریل|می|جون|جولای|آگوست|سپتامبر|اکتبر|نوامبر|دسامبر",
    shortMonths: "ژانـ|فور|مارس|آپر|می|جون|جولـ|آگو|سپتـ|اکتـ|نوامـ|دسامـ",
    shortWeekdays: "1ش|2ش|3ش|4ش|5ش|ج|ش",
    date: "{weekday} {ordinal} {monthName} {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  fi: {
    week: "14",
    labels: "Tänään, #|#, valittu|Valitse kuukausi|Valitse vuosi|Siirry edelliseen kuukauteen|Siirry seuraavaan kuukauteen|Navigointipalkki|Viikko #|Viikkonumero"
  },
  fr: {
    week: "14",
    labels: "Aujourd'hui, #|#, sélectionné|Choisir le mois|Choisir l'année|Aller au mois précédent|Aller au mois suivant|Barre de navigation|Semaine #|Numéro de semaine"
  },
  "fr-CA": {
    week: "01",
    shortMonths: "janv.|févr.|mars|avr.|mai|juin|juil.|août|sept.|oct.|nov.|déc."
  },
  "fr-CH": {
    week: "14",
    date: "{weekday} {day} {monthName} {year}"
  },
  fy: {
    week: "14",
    labels: "Hjoed, #|#, selektearre|Kies de moanne|Kies it jier|Nei foarige moanne|Nei folgjende moanne|Navigaasjebalke|Wike #|Wikenûmer",
    months: "jannewaris|febrewaris|maart|april|maaie|juny|july|augustus|septimber|oktober|novimber|desimber",
    shortMonths: "jan.|feb.|mrt.|apr.|mai.|jun.|jul.|aug.|sep.|okt.|nov.|des.",
    weekdays: "snein|moandei|tiisdei|woansdei|tongersdei|freed|sneon",
    shortWeekdays: "si|mo|ti|wo|to|fr|so",
    date: "{weekday} {day} {monthName} {year}"
  },
  gd: {
    week: "01",
    labels: "An-diugh, #|#, air a thaghadh|Tagh am mìos|Tagh am bliadhna|Rach gu mìos roimhe|Rach gu mìos an ath mhìos|Bàr seòlaidh|Seachdain #|Àireamh seachdain",
    months: "Am Faoilleach|An Gearran|Am Màrt|An Giblean|An Cèitean|An t-Ògmhios|An t-Iuchar|An Lùnastal|An t-Sultain|An Dàmhair|An t-Samhain|An Dùbhlachd",
    shortMonths: "Faoi|Gear|Màrt|Gibl|Cèit|Ògmh|Iuch|Lùn|Sult|Dàmh|Samh|Dùbh",
    weekdays: "Didòmhnaich|Diluain|Dimàirt|Diciadain|Diardaoin|Dihaoine|Disathairne",
    shortWeekdays: "Dò|Lu|Mà|Ci|Ar|Ha|Sa",
    date: "{weekday}, {monthName} {ordinal}, {year}",
    ordinals: "1d|2na|3mh|4mh|5mh|6mh|7mh|8mh|9mh|10mh|11mh|12na|13mh|14mh|15mh|16mh|17mh|18mh|19mh|20mh|21d|22na|23mh|24mh|25mh|26mh|27mh|28mh|29mh|30mh|31d"
  },
  gl: {
    week: "11",
    labels: "Hoxe, #|#, seleccionado|Escoller o mes|Escoller o ano|Ir ao mes anterior|Ir ao mes seguinte|Barra de navegación|Semana #|Número de semana",
    months: "xaneiro|febreiro|marzo|abril|maio|xuño|xullo|agosto|setembro|outubro|novembro|decembro",
    shortMonths: "xan|feb|mar|abr|mai|xun|xul|ago|set|out|nov|dec",
    weekdays: "domingo|luns|martes|mércores|xoves|venres|sábado",
    shortWeekdays: "do|lu|ma|me|xo|ve|sa",
    date: "{weekday}, {day} de {monthName} {year}"
  },
  gu: {
    week: "14",
    labels: "આજે, #|#, પસંદ કરાયેલ|મહિનો પસંદ કરો|વર્ષ પસંદ કરો|પાછલા મહિને જાઓ|આગલા મહિને જાઓ|નેવિગેશન બાર|અઠવાડિયું #|અઠવાડિયાનો નંબર",
    months: "જાન્યુઆરી|ફેબ્રુઆરી|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઇ|ઓગસ્ટ|સપ્ટેમ્બર|ઓક્ટોબર|નવેમ્બર|ડિસેમ્બર",
    shortMonths: "જાન્યુ|ફેબ્રુ|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઈ|ઑગસ્ટ|સપ્ટે|ઓક્ટો|નવે|ડિસે",
    shortWeekdays: "ર|સો|મં|બુ|ગુ|શુ|શ",
    date: "{weekday}, {ordinal} {monthName}, {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  he: {
    week: "01",
    labels: "היום, #|#, נבחר|בחר את החודש|בחר את השנה|עבור לחודש הקודם|עבור לחודש הבא|סרגל ניווט|שבוע #|מספר שבוע",
    shortWeekdays: "א׳|ב׳|ג׳|ד׳|ה׳|ו׳|ש׳"
  },
  hi: {
    week: "04",
    labels: "आज, #|#, चयनित|महीना चुनें|वर्ष चुनें|पिछले महीने पर जाएं|अगले महीने पर जाएं|नेविगेशन बार|सप्ताह #|सप्ताह संख्या",
    shortMonths: "जन|फ़र|मार्च|अप्रैल|मई|जून|जुल|अग|सित|अक्टू|नव|दिस",
    shortWeekdays: "र|सो|मं|बु|गु|शु|श",
    date: "{weekday}, {ordinal} {monthName}, {year}",
    ordinals: "१|२|३|४|५|६|७|८|९|१०|११|१२|१३|१४|१५|१६|१७|१८|१९|२०|२१|२२|२३|२४|२५|२६|२७|२८|२९|३०|३१"
  },
  hr: {
    week: "11",
    labels: "Danas, #|#, odabrano|Odaberite mjesec|Odaberite godinu|Prijeđi na prethodni mjesec|Prijeđi na sljedeći mjesec|Navigacijska traka|Tjedan #|Broj tjedna",
    shortWeekdays: "ned|pon|uto|sri|čet|pet|sub",
    date: "{weekday}, {ordinal} {month} {year}.",
    dateMonths: "siječnja|veljače|ožujka|travnja|svibnja|lipnja|srpnja|kolovoza|rujna|listopada|studenog|prosinca",
    ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
  },
  ht: {
    week: "14",
    labels: "Jodi a, #|#, chwazi|Chwazi mwa a|Chwazi ane a|Ale nan mwa anvan|Ale nan pwochen mwa|Ba navigasyon|Semèn #|Nimewo semèn",
    months: "janvye|fevrye|mas|avril|me|jen|jiyè|out|septanm|oktòb|novanm|desanm",
    shortMonths: "janv.|fevr.|mas|avr.|me|jen|jiyè|out|sept.|okt.|nov.|des.",
    weekdays: "dimanch|lendi|madi|mèkredi|jedi|vandredi|samdi",
    shortWeekdays: "di|le|ma|mè|je|va|sa",
    date: "{weekday} {day} {monthName} {year}"
  },
  hu: {
    week: "14",
    labels: "Ma, #|#, kiválasztva|Válassza ki a hónapot|Válassza ki az évet|Ugrás az előző hónapra|Ugrás a következő hónapra|Navigációs sáv|Hét #|Hét száma",
    shortWeekdays: "V|H|K|Sze|Cs|P|Szo"
  },
  hy: {
    week: "11",
    labels: "Այսօր, #|#, ընտրված|Ընտրեք ամիսը|Ընտրեք տարին|Անցնել նախորդ ամսին|Անցնել հաջորդ ամսին|Նավիգացիայի վահանակ|Շաբաթ #|Շաբաթվա համարը",
    months: "հունվար|փետրվար|մարտ|ապրիլ|մայիս|հունիս|հուլիս|օգոստոս|սեպտեմբեր|հոկտեմբեր|նոյեմբեր|դեկտեմբեր",
    shortMonths: "հուն|փետ|մար|ապր|մայ|հուն|հուլ|օգս|սեպ|հոկ|նոյ|դեկ",
    weekdays: "կիրակի|երկուշաբթի|երեքշաբթի|չորեքշաբթի|հինգշաբթի|ուրբաթ|շաբաթ",
    shortWeekdays: "կր|եր|եք|չք|հգ|ուր|շբ",
    date: "{day} {monthName}, {year}, {weekday}"
  },
  id: {
    week: "11",
    labels: "Hari ini, #|#, dipilih|Pilih bulan|Pilih tahun|Ke bulan sebelumnya|Ke bulan berikutnya|Bilah navigasi|Minggu #|Nomor minggu",
    shortMonths: "Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agt|Sep|Okt|Nov|Des",
    shortWeekdays: "Min|Sen|Sel|Rab|Kam|Jum|Sab"
  },
  is: {
    week: "14",
    labels: "Í dag, #|#, valið|Veldu mánuð|Veldu árið|Farðu í fyrri mánuð|Farðu í næsta mánuð|Leiðarstika|Vika #|Vikunúmer",
    months: "janúar|febrúar|mars|apríl|maí|júní|júlí|ágúst|september|október|nóvember|desember",
    shortMonths: "jan.|feb.|mars|apríl|maí|júní|júlí|ágúst|sept.|okt.|nóv.|des.",
    weekdays: "sunnudagur|mánudagur|þriðjudagur|miðvikudagur|fimmtudagur|föstudagur|laugardagur",
    shortWeekdays: "Su|Má|Þr|Mi|Fi|Fö|La",
    date: "{weekday}, {ordinal} {monthName} {year}",
    ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
  },
  it: {
    week: "14",
    labels: "Oggi, #|#, selezionato|Scegli il mese|Scegli l’anno|Vai al mese precedente|Vai al mese successivo|Barra di navigazione|Settimana #|Numero settimana",
    shortWeekdays: "dom|lun|mar|mer|gio|ven|sab"
  },
  "it-CH": {
    week: "14",
    labels: "Oggi, #|#, selezionato|Scegli il mese|Scegli l'anno|Vai al mese precedente|Vai al mese successivo|Barra di navigazione|Settimana #|Numero settimana",
    shortWeekdays: "dom|lun|mar|mer|gio|ven|sab",
    date: "{weekday} {ordinal} {monthName} {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  ja: {
    week: "01",
    labels: "今日、#|#、選択済み|月を選択|年を選択|前の月へ|次の月へ|ナビゲーションバー|第#週|週番号"
  },
  "ja-Hira": {
    week: "01",
    labels: "きょう、#|#、せんたくずみ|つきをえらぶ|としをえらぶ|まえのつきへ|つぎのつきへ|なびげえしょんばあ|しゅう #|しゅうばんごう",
    months: "1がつ|2がつ|3がつ|4がつ|5がつ|6がつ|7がつ|8がつ|9がつ|10がつ|11がつ|12がつ",
    shortMonths: "1がつ|2がつ|3がつ|4がつ|5がつ|6がつ|7がつ|8がつ|9がつ|10がつ|11がつ|12がつ",
    weekdays: "にちようび|げつようび|かようび|すいようび|もくようび|きんようび|どようび",
    shortWeekdays: "にち|げつ|か|すい|もく|きん|ど",
    date: "{year}ねん{monthName}{ordinal}{weekday}",
    ordinals: "1にち|2にち|3にち|4にち|5にち|6にち|7にち|8にち|9にち|10にち|11にち|12にち|13にち|14にち|15にち|16にち|17にち|18にち|19にち|20にち|21にち|22にち|23にち|24にち|25にち|26にち|27にち|28にち|29にち|30にち|31にち"
  },
  ka: {
    week: "11",
    labels: "დღეს, #|#, მონიშნული|აირჩიეთ თვე|აირჩიეთ წელი|გადასვლა წინა თვეზე|გადასვლა შემდეგ თვეზე|ნავიგაციის ზოლი|კვირა #|კვირის ნომერი",
    months: "იანვარი|თებერვალი|მარტი|აპრილი|მაისი|ივნისი|ივლისი|აგვისტო|სექტემბერი|ოქტომბერი|ნოემბერი|დეკემბერი",
    shortMonths: "იან|თებ|მარ|აპრ|მაი|ივნ|ივლ|აგვ|სექ|ოქტ|ნოე|დეკ",
    weekdays: "კვირა|ორშაბათი|სამშაბათი|ოთხშაბათი|ხუთშაბათი|პარასკევი|შაბათი",
    shortWeekdays: "კვი|ორშ|სამ|ოთხ|ხუთ|პარ|შაბ",
    date: "{weekday}, {ordinal} {monthName}, {year}",
    ordinals: "1-ლი|2-ე|3-ე|4-ე|5-ე|6-ე|7-ე|8-ე|9-ე|10-ე|11-ე|12-ე|13-ე|14-ე|15-ე|16-ე|17-ე|18-ე|19-ე|20-ე|21-ე|22-ე|23-ე|24-ე|25-ე|26-ე|27-ე|28-ე|29-ე|30-ე|31-ე"
  },
  kk: {
    week: "11",
    labels: "Бүгін, #|#, таңдалған|Айды таңдаңыз|Жылды таңдаңыз|Алдыңғы айға өту|Келесі айға өту|Навигация жолағы|Апта #|Апта нөмірі",
    months: "қаңтар|ақпан|наурыз|сәуір|мамыр|маусым|шілде|тамыз|қыркүйек|қазан|қараша|желтоқсан",
    shortMonths: "қаң|ақп|нау|сәу|мам|мау|шіл|там|қыр|қаз|қар|жел",
    weekdays: "жексенбі|дүйсенбі|сейсенбі|сәрсенбі|бейсенбі|жұма|сенбі",
    shortWeekdays: "жс|дс|сс|ср|бс|жм|сб",
    date: "{weekday}, {ordinal} {monthName} {year} ж.",
    ordinals: "1-ші|2-ші|3-ші|4-ші|5-ші|6-шы|7-ші|8-ші|9-шы|10-шы|11-ші|12-ші|13-ші|14-ші|15-ші|16-шы|17-ші|18-ші|19-шы|20-шы|21-ші|22-ші|23-ші|24-ші|25-ші|26-шы|27-ші|28-ші|29-шы|30-шы|31-ші"
  },
  km: {
    week: "01",
    labels: "ថ្ងៃ​នេះ, #|#, បាន​ជ្រើស|ជ្រើសខែ|ជ្រើសឆ្នាំ|ទៅខែមុន|ទៅខែក្រោយ|របាររុករក|សប្ដាហ៍ #|លេខសប្ដាហ៍",
    months: "មករា|កុម្ភៈ|មីនា|មេសា|ឧសភា|មិថុនា|កក្កដា|សីហា|កញ្ញា|តុលា|វិច្ឆិកា|ធ្នូ",
    shortMonths: "មករា|កុម្ភៈ|មីនា|មេសា|ឧសភា|មិថុនា|កក្កដា|សីហា|កញ្ញា|តុលា|វិច្ឆិកា|ធ្នូ",
    weekdays: "អាទិត្យ|ចន្ទ|អង្គារ|ពុធ|ព្រហស្បតិ៍|សុក្រ|សៅរ៍",
    shortWeekdays: "អា|ច|អ|ព|ព្រ|សុ|ស",
    date: "{weekday} {ordinal} {monthName} {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  kn: {
    week: "11",
    labels: "ಇಂದು, #|#, ಆಯ್ಕೆ ಮಾಡಿದ|ತಿಂಗಳ ಆಯ್ಕೆ|ವರ್ಷ ಆಯ್ಕೆಮಾಡಿ|ಹಿಂದಿನ ತಿಂಗಳಿಗೆ ಹೋಗಿ|ಮುಂದಿನ ತಿಂಗಳಿಗೆ ಹೋಗಿ|ನವಿಗೇಶನ್ ಪಟ್ಟೆ|ವಾರ #|ವಾರ ಸಂಖ್ಯೆ"
  },
  ko: {
    week: "01",
    labels: "오늘, #|#, 선택됨|월 선택|연도 선택|이전 달로 이동|다음 달로 이동|탐색 모음|주 #|주 번호"
  },
  lb: {
    week: "14",
    labels: "Haut, #|#, ausgewielt|Mount auswielen|Joer auswielen|Op de virdrun Mount|Op de nächste Mount|Navigatiounsbar|Woch #|Wochennummer",
    months: "Januar|Februar|Mäerz|Abrëll|Mee|Juni|Juli|August|September|Oktober|November|Dezember",
    shortMonths: "Jan|Feb|Mäe|Abr|Mee|Jun|Jul|Aug|Sep|Okt|Nov|Dez",
    weekdays: "Sonndeg|Méindeg|Dënschdeg|Mëttwoch|Donneschdeg|Freideg|Samschdeg",
    shortWeekdays: "So|Mé|Dë|Më|Do|Fr|Sa",
    date: "{weekday}, {ordinal} {monthName} {year}",
    ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
  },
  lt: {
    week: "14",
    labels: "Šiandien, #|#, pasirinkta|Pasirinkite mėnesį|Pasirinkite metus|Pereiti į ankstesnį mėnesį|Pereiti į kitą mėnesį|Naršymo juosta|Savaitė #|Savaitės numeris",
    shortMonths: "saus.|vas.|kov.|bal.|geg.|birž.|liep.|rugp.|rugs.|spal.|lapkr.|gruod.",
    shortWeekdays: "Sk|Pr|An|Tr|Kt|Pn|Št",
    date: "{year} m. {month} {day} d., {weekday}",
    dateWeekdays: "sekmadienį|pirmadienį|antradienį|trečiadienį|ketvirtadienį|penktadienį|šeštadienį"
  },
  lv: {
    week: "14",
    labels: "Šodien, #|#, izvēlēts|Izvēlieties mēnesi|Izvēlieties gadu|Uz iepriekšējo mēnesi|Uz nākamo mēnesi|Navigācijas josla|Nedēļa #|Nedēļas numurs",
    weekdays: "svētdiena|pirmdiena|otrdiena|trešdiena|ceturtdiena|piektdiena|sestdiena",
    shortWeekdays: "Sv|P|O|T|C|Pk|S",
    date: "{weekday}, {year}. gada {ordinal} {month}",
    dateMonths: "janvārī|februārī|martā|aprīlī|maijā|jūnijā|jūlijā|augustā|septembrī|oktobrī|novembrī|decembrī",
    dateWeekdays: "svētdienā|pirmdienā|otrdienā|trešdienā|ceturtdienā|piektdienā|sestdienā",
    ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
  },
  mk: {
    week: "14",
    labels: "Денес, #|#, избрано|Изберете месец|Изберете година|Оди на претходниот месец|Оди на следниот месец|Лента за навигација|Недела #|Број на недела",
    months: "јануари|февруари|март|април|мај|јуни|јули|август|септември|октомври|ноември|декември",
    shortMonths: "јан|фев|мар|апр|мај|јун|јул|авг|септ|окт|ноем|дек",
    weekdays: "недела|понеделник|вторник|среда|четврток|петок|сабота",
    shortWeekdays: "не|по|вт|ср|че|пе|са",
    date: "{weekday}, {day2} {monthName} {year}"
  },
  mn: {
    week: "11",
    labels: "Өнөөдөр, #|#, сонгогдсон|Сараа сонгоно уу|Жилээ сонгоно уу|Өмнөх сар руу очих|Дараагийн сар руу очих|Навигацийн самбар|Долоо хоног #|Долоо хонгийн дугаар",
    shortMonths: "1-р сар|2-р сар|3-р сар|4-р сар|5-р сар|6-р сар|7-р сар|8-р сар|9-р сар|10-р сар|11-р сар|12-р сар",
    weekdays: "Ням|Даваа|Мягмар|Лхагва|Пүрэв|Баасан|Бямба",
    shortWeekdays: "Ня|Да|Мя|Лх|Пү|Ба|Бя",
    date: "{year} оны {month}ын {ordinal}, {weekday} гараг",
    dateMonths: "нэгдүгээр сар|хоёрдугаар сар|гуравдугаар сар|дөрөвдүгээр сар|тавдугаар сар|зургаадугаар сар|долоодугаар сар|наймдугаар сар|есдүгээр сар|аравдугаар сар|арваннэгдүгээр сар|арван хоёрдугаар сар",
    dateWeekdays: "ням|даваа|мягмар|лхагва|пүрэв|баасан|бямба",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  ms: {
    week: "11",
    labels: "Hari ini, #|#, dipilih|Pilih bulan|Pilih tahun|Pergi ke bulan sebelumnya|Pergi ke bulan seterusnya|Bar navigasi|Minggu #|Nombor minggu",
    shortWeekdays: "Ahd|Isn|Sel|Rab|Kha|Jum|Sab"
  },
  mt: {
    week: "14",
    labels: "Illum, #|#, magħżul|Agħżel ix-xahar|Agħżel is-sena|Mur għax-xahar ta' qabel|Mur għax-xahar li jmiss|Bar tan-navigazzjoni|Ġimgħa #|Numru tal-ġimgħa",
    months: "Jannar|Frar|Marzu|April|Mejju|Ġunju|Lulju|Awwissu|Settembru|Ottubru|Novembru|Diċembru",
    shortMonths: "Jan|Fra|Mar|Apr|Mej|Ġun|Lul|Aww|Set|Ott|Nov|Diċ",
    weekdays: "Il-Ħadd|It-Tnejn|It-Tlieta|L-Erbgħa|Il-Ħamis|Il-Ġimgħa|Is-Sibt",
    shortWeekdays: "Ħa|Tn|Tl|Er|Ħa|Ġi|Si",
    date: "{weekday}, {day} {monthName} {year}"
  },
  nb: {
    week: "14",
    labels: "I dag, #|#, valgt|Velg måned|Velg år|Gå til forrige måned|Gå til neste måned|Navigasjonslinje|Uke #|Ukenummer",
    shortMonths: "jan.|feb.|mars|apr.|mai|juni|juli|aug.|sep.|okt.|nov.|des."
  },
  nl: {
    week: "14",
    labels: "Vandaag, #|#, geselecteerd|Kies de maand|Kies het jaar|Ga naar vorige maand|Ga naar volgende maand|Navigatiebalk|Week #|Weeknummer",
    shortMonths: "jan.|feb.|mrt.|apr.|mei|jun.|jul.|aug.|sep.|okt.|nov.|dec."
  },
  "nl-BE": {
    week: "14",
    shortMonths: "jan.|feb.|mrt.|apr.|mei|jun.|jul.|aug.|sep.|okt.|nov.|dec."
  },
  nn: {
    week: "14",
    labels: "I dag, #|#, vald|Vel månad|Vel år|Gå til førre månad|Gå til neste månad|Navigasjonslinje|Veke #|Vekenummer",
    months: "januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember",
    shortMonths: "jan.|feb.|mars|apr.|mai|juni|juli|aug.|sep.|okt.|nov.|des.",
    weekdays: "sundag|måndag|tysdag|onsdag|torsdag|fredag|laurdag",
    shortWeekdays: "su|må|ty|on|to|fr|lau",
    date: "{weekday} {ordinal} {monthName} {year}",
    ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
  },
  oc: {
    week: "14",
    labels: "Uèi, #|#, seleccionat|Causissètz lo mes|Causissètz l'annada|Anar al mes precedent|Anar al mes que ven|Barra de navigacion|Setmana #|Numèro de setmana",
    months: "genièr|febrièr|març|abril|mai|junh|julhet|agost|setembre|octòbre|novembre|decembre",
    shortMonths: "gen.|febr.|març|abr.|mai|junh|jul.|ag.|set.|oct.|nov.|dec.",
    weekdays: "dimenge|diluns|dimars|dimècres|dijòus|divendres|dissabte",
    shortWeekdays: "dg.|dl.|dm.|dc.|dj.|dv.|ds.",
    date: "{weekday} {day} de {monthName} {year}"
  },
  pl: {
    week: "14",
    labels: "Dziś, #|#, zaznaczony|Wybierz miesiąc|Wybierz rok|Przejdź do poprzedniego miesiąca|Przejdź do następnego miesiąca|Pasek nawigacyjny|Tydzień #|Numer tygodnia",
    shortWeekdays: "nie|pon|wto|śro|czw|pią|sob"
  },
  pt: {
    week: "04",
    labels: "Hoje, #|#, selecionado|Escolha o mês|Escolha o ano|Ir para o mês anterior|Ir para o próximo mês|Barra de navegação|Semana #|Número da semana",
    shortMonths: "jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez",
    shortWeekdays: "dom|seg|ter|qua|qui|sex|sáb"
  },
  "pt-BR": {
    week: "01",
    shortMonths: "jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez",
    shortWeekdays: "dom|seg|ter|qua|qui|sex|sab"
  },
  ro: {
    week: "11",
    labels: "Astăzi, #|#, selectat|Alege luna|Alege anul|Mergi la luna anterioară|Mergi la luna următoare|Bară de navigare|Săptămâna #|Numărul săptămânii",
    shortMonths: "ian|feb|mar|apr|mai|iun|iul|aug|sep|oct|noi|dec"
  },
  ru: {
    week: "11",
    labels: "Сегодня, #|#, выбрано|Выберите месяц|Выберите год|Перейти к предыдущему месяцу|Перейти к следующему месяцу|Панель навигации|Неделя #|Номер недели",
    shortMonths: "янв.|фев.|март|апр.|май|июнь|июль|авг.|сент.|окт.|нояб.|дек."
  },
  se: {
    week: "14",
    labels: "Odne, #|#, válljejuvvon|Vállje mánnu|Vállje jahki|Mana ovddit mánu|Mana boahtte mánu|Navigasuvnnabár|Vahkku #|Vahkku lohku",
    months: "ođđajagemánnu|guovvamánnu|njukčamánnu|cuoŋománnu|miessemánnu|geassemánnu|suoidnemánnu|borgemánnu|čakčamánnu|golggotmánnu|skábmamánnu|juovlamánnu",
    shortMonths: "ođđa|guov|njuk|cuo|mies|geas|suoi|borg|čakč|golg|skáb|juov",
    weekdays: "sotnabeaivi|vuossárga|maŋŋebárga|gaskavahkku|duorastat|bearjadat|lávvardat",
    shortWeekdays: "sotn|vuos|maŋ|gask|duor|bear|láv",
    date: "{weekday} {monthName} {ordinal} b. {year}",
    ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
  },
  sk: {
    week: "14",
    labels: "Dnes, #|#, vybraté|Vyberte mesiac|Vyberte rok|Prejsť na predchádzajúci mesiac|Prejsť na ďalší mesiac|Navigačný panel|Týždeň #|Číslo týždňa"
  },
  sl: {
    week: "11",
    labels: "Danes, #|#, izbrano|Izberite mesec|Izberite leto|Pojdi na prejšnji mesec|Pojdi na naslednji mesec|Navigacijska vrstica|Teden #|Številka tedna",
    shortWeekdays: "ned.|pon.|tor.|sre.|čet.|pet.|sob.",
    date: "{weekday}, {day2}. {monthName} {year}"
  },
  sq: {
    week: "11",
    labels: "Sot, #|#, zgjedhur|Zgjidhni muajin|Zgjidhni vitin|Shko te muaji i mëparshëm|Shko te muaji tjetër|Shiriti i navigimit|Java #|Numri i javës",
    months: "Janar|Shkurt|Mars|Prill|Maj|Qershor|Korrik|Gusht|Shtator|Tetor|Nëntor|Dhjetor",
    shortMonths: "Jan|Shk|Mar|Pri|Maj|Qer|Kor|Gus|Sht|Tet|Nën|Dhj",
    weekdays: "Dielë|Hënë|Martë|Mërkurë|Enjte|Premte|Shtunë",
    shortWeekdays: "Di|Hë|Ma|Më|En|Pr|Sh",
    date: "{weekday}, {monthName} {ordinal}, {year}",
    ordinals: "1-rë|2-të|3-të|4t|5-të|6-të|7-të|8-të|9-të|10-të|11-të|12-të|13-të|14-të|15-të|16-të|17-të|18-të|19-të|20-të|21-të|22-të|23-të|24-të|25-të|26-të|27-të|28-të|29-të|30-të|31-të"
  },
  sr: {
    week: "11",
    labels: "Данас, #|#, изабрано|Изаберите месец|Изаберите годину|Идите на претходни месец|Идите на следећи месец|Навигациона трака|Недеља #|Број недеље"
  },
  "sr-Latn": {
    week: "11",
    labels: "Danas, #|#, izabrano|Izaberite mesec|Izaberite godinu|Idite na prethodni mesec|Idite na sledeći mesec|Navigaciona traka|Nedelja #|Broj nedelje",
    shortWeekdays: "ned|pon|uto|sre|čet|pet|sub"
  },
  sv: {
    week: "14",
    labels: "Idag, #|#, vald|Välj månad|Välj år|Gå till föregående månad|Gå till nästa månad|Navigationsfält|Vecka #|Veckonummer"
  },
  ta: {
    week: "14",
    labels: "இன்று, #|#, தேர்ந்தெடுக்கப்பட்டது|மாதத்தை தேர்வு செய்யவும்|ஆண்டை தேர்வு செய்யவும்|முந்தைய மாதத்துக்கு செல்லவும்|அடுத்த மாதத்துக்கு செல்லவும்|வழிசெலுத்தல் பட்டை|வாரம் #|வார எண்",
    shortWeekdays: "ஞா|தி|செ|பு|வி|வெ|ச"
  },
  te: {
    week: "01",
    labels: "ఈ రోజు, #|#, ఎంచుకోబడింది|నెలను ఎంచుకోండి|సంవత్సరాన్ని ఎంచుకోండి|మునుపటి నెలకు వెళ్లండి|తదుపరి నెలకు వెళ్లండి|నావిగేషన్ పట్టీ|వారం #|వారం సంఖ్య"
  },
  th: {
    week: "01",
    labels: "วันนี้, #|#, เลือกแล้ว|เลือกเดือน|เลือกปี|ไปเดือนก่อนหน้า|ไปเดือนถัดไป|แถบนำทาง|สัปดาห์ #|หมายเลขสัปดาห์",
    weekdays: "อาทิตย์|จันทร์|อังคาร|พุธ|พฤหัสบดี|ศุกร์|เสาร์",
    shortWeekdays: "อา.|จ.|อ.|พ.|พฤ.|ศ.|ส."
  },
  tr: {
    week: "11",
    labels: "Bugün, #|#, seçili|Ayı seçin|Yılı seçin|Önceki aya git|Sonraki aya git|Gezinme çubuğu|Hafta #|Hafta numarası",
    shortWeekdays: "Pz|Pt|Sa|Ça|Pe|Cu|Ct"
  },
  ug: {
    week: "01",
    labels: "بۈگۈن، #|#، تاللانغان|ئاي تاللاڭ|يىل تاللاڭ|ئالدىنقى ئايغا يۆتكەڭ|كېيىنكى ئايغا يۆتكەڭ|يولباشچى بالداق|ھەپتە #|ھەپتە نومۇرى",
    months: "يانۋار|فېۋىرال|مارت|ئاپرىل|ماي|ئىيۇن|ئىيول|ئاۋغۇست|سىنتەبىر|ئۆكتەبىر|نويابىر|دىكابىر",
    shortMonths: "يانۋار|فېۋىرال|مارت|ئاپرىل|ماي|ئىيۇن|ئىيول|ئاۋغۇست|سىنتەبىر|ئۆكتەبىر|نويابىر|دىكابىر",
    weekdays: "يەكشەنبە|دۈشەنبە|سەيشەنبە|چارشەنبە|پەيشەنبە|جۈمە|شەنبە",
    shortWeekdays: "ي|د|س|چ|پ|ج|ش",
    date: "{weekday}, {monthName} {ordinal}, {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  uk: {
    week: "11",
    labels: "Сьогодні, #|#, вибрано|Виберіть місяць|Виберіть рік|Перейти до попереднього місяця|Перейти до наступного місяця|Панель навігації|Тиждень #|Номер тижня",
    shortMonths: "січ.|лют.|берез.|квіт.|трав.|черв.|лип.|серп.|верес.|жовт.|листоп.|груд.",
    weekdays: "неділя|понеділок|вівторок|середа|четвер|п’ятниця|субота",
    date: "{weekday}, {ordinal} {month} {year} р.",
    ordinals: "1-е|2-е|3-є|4-е|5-е|6-е|7-е|8-е|9-е|10-е|11-е|12-е|13-е|14-е|15-е|16-е|17-е|18-е|19-е|20-е|21-е|22-е|23-є|24-е|25-е|26-е|27-е|28-е|29-е|30-е|31-е"
  },
  uz: {
    week: "11",
    labels: "Bugun, #|#, tanlangan|Oyni tanlang|Yilni tanlang|Oldingi oyga o'ting|Keyingi oyga o'ting|Navigatsiya paneli|Hafta #|Hafta raqami",
    months: "Yanvar|Fevral|Mart|Aprel|May|Iyun|Iyul|Avgust|Sentabr|Oktabr|Noyabr|Dekabr",
    shortMonths: "Yan|Fev|Mar|Apr|May|Iyun|Iyul|Avg|Sen|Okt|Noy|Dek",
    weekdays: "Yakshanba|Dushanba|Seshanba|Chorshanba|Payshanba|Juma|Shanba",
    shortWeekdays: "Ya|Du|Se|Cho|Pa|Ju|Sha",
    date: "{weekday}, {ordinal} {monthName}, {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  "uz-Cyrl": {
    week: "11",
    labels: "Бугун, #|#, танланган|Ойни танланг|Йилни танланг|Олдинги ойга ўтинг|Кейинги ойга ўтинг|Навигация панели|Ҳафта #|Ҳафта рақами",
    months: "январ|феврал|март|апрел|май|июн|июл|август|сентабр|октабр|ноябр|декабр",
    shortWeekdays: "як|ду|се|чо|па|жу|ша",
    date: "{weekday}, {ordinal} {monthName}, {year}",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  vi: {
    week: "11",
    labels: "Hôm nay, #|#, đã chọn|Chọn tháng|Chọn năm|Đến tháng trước|Đến tháng tiếp theo|Thanh điều hướng|Tuần #|Số tuần",
    months: "Tháng Một|Tháng Hai|Tháng Ba|Tháng Tư|Tháng Năm|Tháng Sáu|Tháng Bảy|Tháng Tám|Tháng Chín|Tháng Mười|Tháng Mười Một|Tháng Mười Hai",
    shortMonths: "Thg 1|Thg 2|Thg 3|Thg 4|Thg 5|Thg 6|Thg 7|Thg 8|Thg 9|Thg 10|Thg 11|Thg 12",
    shortWeekdays: "CN|Th 2|Th 3|Th 4|Th 5|Th 6|Th 7",
    date: "{weekday}, ngày {ordinal} {month} năm {year}",
    dateMonths: "tháng 01|tháng 02|tháng 03|tháng 04|tháng 05|tháng 06|tháng 07|tháng 08|tháng 09|tháng 10|tháng 11|tháng 12",
    ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
  },
  zh: {
    week: "14",
    labels: "今天，#|#，已选择|选择月份|选择年份|前往上个月|前往下个月|导航栏|第 # 周|周数",
    shortWeekdays: "日|一|二|三|四|五|六",
    date: "{year}年{month}月{ordinal} {weekday}",
    ordinals: "1日|2日|3日|4日|5日|6日|7日|8日|9日|10日|11日|12日|13日|14日|15日|16日|17日|18日|19日|20日|21日|22日|23日|24日|25日|26日|27日|28日|29日|30日|31日"
  },
  "zh-HK": {
    week: "01",
    labels: "今日，#|#，已選擇|選擇月份|選擇年份|前往上個月|前往下個月|導覽列|第 # 週|週數",
    shortWeekdays: "日|一|二|三|四|五|六",
    date: "{year}年{month}月{ordinal} {weekday}",
    ordinals: "1日|2日|3日|4日|5日|6日|7日|8日|9日|10日|11日|12日|13日|14日|15日|16日|17日|18日|19日|20日|21日|22日|23日|24日|25日|26日|27日|28日|29日|30日|31日"
  },
  "zh-TW": {
    week: "14",
    labels: "今天，#|#，已選取|選擇月份|選擇年份|前往上個月|前往下個月|導覽列|第 # 週|週數",
    shortWeekdays: "日|一|二|三|四|五|六",
    date: "{year}年{month}月{ordinal} {weekday}",
    ordinals: "1日|2日|3日|4日|5日|6日|7日|8日|9日|10日|11日|12日|13日|14日|15日|16日|17日|18日|19日|20日|21日|22日|23日|24日|25日|26日|27日|28日|29日|30日|31日"
  }
}
