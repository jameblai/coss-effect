import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover, Select } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { de, es } from "#lib/calendar-locales"
import { Button } from "#ui/button"
import {
  Calendar,
  CalendarDateRange,
  type CalendarMultipleOptions,
  type CalendarRangeOptions,
  type CalendarSingleOptions
} from "#ui/calendar"
import { PopoverPopup, PopoverTrigger } from "#ui/popover"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { mount, type Mounted } from "../support/mount.ts"

const utc = (day: string): DateTime.Utc => DateTime.makeUnsafe(`${day}T00:00:00Z`)
const today = utc("2026-07-15")
const iso = (date: DateTime.Utc | null): string => date === null ? "none" : DateTime.formatIsoDateUtc(date)

const Message = UiSchema.TaggedEnum({
  PickedDate: { date: Schema.NullOr(Schema.DateTimeUtc) },
  PickedDates: { dates: Schema.Array(Schema.DateTimeUtc) },
  PickedRange: { range: Schema.NullOr(CalendarDateRange) },
  ChangedMonth: { month: Schema.DateTimeUtc }
})

const Model = Schema.Struct({
  date: Schema.NullOr(Schema.DateTimeUtc),
  dates: Schema.Array(Schema.DateTimeUtc),
  range: Schema.NullOr(CalendarDateRange),
  month: Schema.NullOr(Schema.DateTimeUtc)
})
type Msg = typeof Message.Type

/** A calendar whose selection lives in a Model, written next to it, with the month it last reported. */
const example = (
  options:
    | Partial<CalendarSingleOptions<Msg>>
    | Omit<CalendarMultipleOptions<Msg>, "today">
    | Omit<CalendarRangeOptions<Msg>, "today">,
  initial: Partial<typeof Model.Type> = {}
) =>
  Html.component({ name: "Example", model: Model, message: Message }).make({
    init: () => ({ date: null, dates: [], range: null, month: null, ...initial }),
    update: {
      PickedDate: ($, { date }) => $.evolve({ date }),
      PickedDates: ($, { dates }) => $.evolve({ dates }),
      PickedRange: ($, { range }) => $.evolve({ range }),
      ChangedMonth: ($, { month }) => $.evolve({ month })
    },
    view: (h, model) => {
      const onMonthChange = (month: DateTime.Utc) => Message.ChangedMonth({ month })
      return h.div.children(
        h.output.attr("id", "selected").children(
          options.mode === "multiple"
            ? model.dates.map(iso).join(" ")
            : options.mode === "range"
            ? model.range === null ? "none" : `${iso(model.range.from)}/${iso(model.range.to)}`
            : iso(model.date)
        ),
        h.output.attr("id", "month").children(iso(model.month)),
        options.mode === "multiple"
          ? Calendar(h, {
            today,
            onMonthChange,
            ...options,
            mode: "multiple",
            selected: model.dates,
            onSelect: (dates) => Message.PickedDates({ dates })
          })
          : options.mode === "range"
          ? Calendar(h, {
            today,
            onMonthChange,
            ...options,
            mode: "range",
            selected: model.range,
            onSelect: (range) => Message.PickedRange({ range })
          })
          : Calendar(h, {
            today,
            onMonthChange,
            ...options,
            selected: model.date,
            onSelect: (date) => Message.PickedDate({ date })
          })
      )
    }
  })

const text = (selector: string): string | null | undefined => document.querySelector(selector)?.textContent
const cell = (day: string): HTMLElement =>
  document.querySelector<HTMLElement>(`[data-day="${day}"]:not([data-outside])`)!
const button = (day: string): HTMLButtonElement => cell(day).querySelector("button")!
const captions = () => Array.from(document.querySelectorAll("table"), (table) => table.getAttribute("aria-label"))
const press = (day: string) => userEvent.click(button(day))
const step = (label: "Next" | "Previous") =>
  userEvent.click(document.querySelector(`[aria-label="Go to the ${label} Month"]`)!)
const eventually = (assertion: () => void) => vi.waitFor(assertion, { timeout: 5000 })
const selects = (value: string) => eventually(() => expect(text("#selected")).toBe(value))
const shows = (months: ReadonlyArray<string>, reported?: string) =>
  eventually(() => {
    expect(captions()).toEqual(months)
    if (reported !== undefined) expect(text("#month")).toBe(reported)
  })
const focuses = (day: string) =>
  eventually(() => {
    expect(document.activeElement?.closest("td")?.getAttribute("data-day")).toBe(day)
    expect(cell(day).getAttribute("data-focused")).toBe("true")
  })

const ControlledMonth = Html.component({
  name: "ControlledMonth",
  props: Schema.Struct({ follows: Schema.Boolean }),
  model: Schema.Struct({ month: Schema.DateTimeUtc }),
  message: UiSchema.TaggedEnum({ ChangedMonth: { month: Schema.DateTimeUtc } })
}).make({
  init: () => ({ month: today }),
  update: { ChangedMonth: ($, { month }) => ($.props.follows ? $.evolve({ month }) : $.model) },
  view: (h, model) =>
    Calendar(h, { today, month: model.month, onMonthChange: (month) => ({ _tag: "ChangedMonth", month }) as const })
})

const EventsMessage = UiSchema.TaggedEnum({ NotedEvent: { event: Schema.String } })

/** Lists every event a calendar reports. */
const EventLog = Html.component({
  name: "EventLog",
  model: Schema.Struct({ events: Schema.Array(Schema.String) }),
  message: EventsMessage
}).make({
  init: () => ({ events: [] }),
  update: { NotedEvent: ($, { event }) => $.evolve({ events: [...$.model.events, event] }) },
  view: (h, model) => {
    const note = (name: string) => (date: DateTime.Utc | null) =>
      EventsMessage.NotedEvent({ event: `${name} ${iso(date)}` })
    return h.div.children(
      Calendar(h, {
        today,
        disabled: utc("2026-07-24"),
        onSelect: note("select"),
        onDayClick: (date, modifiers) =>
          EventsMessage.NotedEvent({ event: `click ${iso(date)}${modifiers["today"] === true ? " today" : ""}` }),
        onDayFocus: note("focus"),
        onDayBlur: note("blur"),
        onDayKeyDown: (date, _modifiers, { key }) => EventsMessage.NotedEvent({ event: `${key} ${iso(date)}` }),
        onDayMouseEnter: note("enter"),
        onDayMouseLeave: note("leave"),
        onNextClick: note("next"),
        onPrevClick: note("previous")
      }),
      h.output.attr("id", "events").children(model.events.join(", "))
    )
  }
})

describe("calendar", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  describe("single", () => {
    it("selects the pressed day, and nothing when it is pressed again", async () => {
      mounted = await mount(example({}))
      expect(document.querySelectorAll("td")).toHaveLength(42)
      expect(button("2026-07-21").getBoundingClientRect().width).toBe(36)

      await press("2026-07-21")
      await selects("2026-07-21")
      expect(cell("2026-07-21").getAttribute("aria-selected")).toBe("true")
      expect(button("2026-07-21").getAttribute("aria-label")).toBe("Tuesday, July 21st, 2026, selected")
      expect(document.querySelectorAll("[data-selected]")).toHaveLength(1)

      await press("2026-07-22")
      await selects("2026-07-22")
      await press("2026-07-22")
      await selects("none")
      expect(document.querySelector("[data-selected]")).toBeNull()
    })

    it("keeps the day when required", async () => {
      mounted = await mount(example({ required: true }))
      await press("2026-07-21")
      await selects("2026-07-21")
      await press("2026-07-21")
      await mounted.settle()
      expect(text("#selected")).toBe("2026-07-21")
    })

    it("selects a day of the next month without leaving this one", async () => {
      mounted = await mount(example({}))
      await userEvent.click(document.querySelector("[data-day='2026-08-04'] > button")!)
      await selects("2026-08-04")
      expect(captions()).toEqual(["July 2026"])
      expect(text("#month")).toBe("none")
    })

    it("doesn't select a disabled day", async () => {
      mounted = await mount(example({ disabled: { dayOfWeek: [0, 6] } }))
      expect(button("2026-07-18").disabled).toBe(true)
      button("2026-07-18").click()
      await press("2026-07-17")
      await selects("2026-07-17")
    })
  })

  describe("range", () => {
    it("starts, ends, moves its ends and clears", async () => {
      mounted = await mount(example({ mode: "range" }))
      await press("2026-07-14")
      await selects("2026-07-14/2026-07-14")
      await press("2026-07-17")
      await selects("2026-07-14/2026-07-17")
      expect(cell("2026-07-14").className).toContain("range-start")
      expect(cell("2026-07-15").className).toContain("range-middle")
      expect(cell("2026-07-17").className).toContain("range-end")
      expect(document.querySelectorAll("[data-selected]")).toHaveLength(4)
      // A middle day squares off, the ends round their outer corners only.
      expect(getComputedStyle(button("2026-07-15")).borderRadius).toBe("0px")
      expect(getComputedStyle(button("2026-07-14")).borderTopRightRadius).toBe("0px")
      expect(getComputedStyle(button("2026-07-14")).borderTopLeftRadius).not.toBe("0px")

      await press("2026-07-10")
      await selects("2026-07-10/2026-07-17")
      await press("2026-07-15")
      await selects("2026-07-10/2026-07-15")
      await press("2026-07-10")
      await selects("2026-07-10/2026-07-10")
      await press("2026-07-10")
      await selects("none")
    })

    it("starts over with resetOnSelect", async () => {
      mounted = await mount(example({ mode: "range", resetOnSelect: true }))
      await press("2026-07-14")
      await selects("2026-07-14/none")
      await press("2026-07-10")
      await selects("2026-07-10/2026-07-14")
      await press("2026-07-20")
      await selects("2026-07-20/none")
    })

    it("holds no disabled day with excludeDisabled", async () => {
      mounted = await mount(example({ mode: "range", excludeDisabled: true, disabled: utc("2026-07-16") }))
      await press("2026-07-13")
      await selects("2026-07-13/2026-07-13")
      await press("2026-07-15")
      await selects("2026-07-13/2026-07-15")
      await press("2026-07-20")
      await selects("2026-07-20/none")
    })

    it("respects min and max", async () => {
      mounted = await mount(example({ mode: "range", min: 2, max: 5 }))
      await press("2026-07-10")
      await selects("2026-07-10/none")
      await press("2026-07-11")
      await selects("2026-07-11/none")
      await press("2026-07-15")
      await selects("2026-07-11/2026-07-15")
      await press("2026-07-20")
      await selects("2026-07-20/none")
    })

    it("runs over two months", async () => {
      mounted = await mount(example({ mode: "range", numberOfMonths: 2 }))
      await press("2026-07-29")
      await selects("2026-07-29/2026-07-29")
      await press("2026-08-02")
      await selects("2026-07-29/2026-08-02")
      // August's first days show in July's grid too, and can be pressed there.
      const copy = document.querySelector<HTMLButtonElement>("[data-day='2026-08-05'][data-outside] > button")!
      expect(copy.disabled).toBe(false)
      await userEvent.click(copy)
      await selects("2026-07-29/2026-08-05")
    })
  })

  describe("multiple", () => {
    it("adds and removes days", async () => {
      mounted = await mount(example({ mode: "multiple" }))
      await press("2026-07-21")
      await press("2026-07-07")
      await selects("2026-07-21 2026-07-07")
      expect(document.querySelectorAll("[data-selected]")).toHaveLength(2)
      await press("2026-07-21")
      await selects("2026-07-07")
      await press("2026-07-07")
      await selects("")
    })

    it("respects min, max and required", async () => {
      mounted = await mount(example({ mode: "multiple", min: 2, max: 3 }))
      await press("2026-07-01")
      await press("2026-07-02")
      await selects("2026-07-01 2026-07-02")
      await press("2026-07-02")
      await mounted.settle()
      expect(text("#selected")).toBe("2026-07-01 2026-07-02")
      await press("2026-07-03")
      await selects("2026-07-01 2026-07-02 2026-07-03")
      await press("2026-07-08")
      await selects("2026-07-08")
      await mounted.unmount()

      mounted = await mount(example({ mode: "multiple", required: true }, { dates: [utc("2026-07-01")] }))
      await press("2026-07-01")
      await mounted.settle()
      expect(text("#selected")).toBe("2026-07-01")
    })
  })

  describe("months", () => {
    it("moves by itself and reports it", async () => {
      mounted = await mount(example({}))
      expect(captions()).toEqual(["July 2026"])
      await step("Next")
      await shows(["August 2026"], "2026-08-01")
      await step("Previous")
      await step("Previous")
      await shows(["June 2026"], "2026-06-01")
    })

    it("stays where a controlled month says", async () => {
      mounted = await mount(example({ month: utc("2026-07-01") }))
      await step("Next")
      await eventually(() => expect(text("#month")).toBe("2026-08-01"))
      await mounted.settle()
      expect(captions()).toEqual(["July 2026"])
    })

    it("moves by as many months as it shows with pagedNavigation", async () => {
      mounted = await mount(example({ numberOfMonths: 2, pagedNavigation: true }))
      await step("Next")
      await shows(["September 2026", "October 2026"])
    })

    it("stops at startMonth and endMonth, keeping focus on the button", async () => {
      mounted = await mount(example({ startMonth: utc("2026-06-10"), endMonth: utc("2026-08-10") }))
      await step("Next")
      await shows(["August 2026"])
      const next = document.querySelector<HTMLButtonElement>("[aria-label='Go to the Next Month']")!
      expect(next.getAttribute("aria-disabled")).toBe("true")
      expect(document.activeElement).toBe(next)
      await userEvent.keyboard("{Enter}")
      await mounted.settle()
      expect(captions()).toEqual(["August 2026"])
      await step("Previous")
      await step("Previous")
      await shows(["June 2026"])
      await userEvent.keyboard("{Enter}")
      await mounted.settle()
      expect(captions()).toEqual(["June 2026"])
      // Days before the first month are hidden.
      expect(document.querySelector("[data-day='2026-05-31']")?.childElementCount).toBe(0)
    })

    it("goes to the month and the year picked in the dropdowns", async () => {
      mounted = await mount(example({ captionLayout: "dropdown", endMonth: utc("2030-12-01") }))
      const dropdown = (name: string) => document.querySelector<HTMLSelectElement>(`select[aria-label='Choose the ${name}']`)!
      await userEvent.selectOptions(dropdown("Month"), "11")
      await shows(["December 2026"])
      await userEvent.selectOptions(dropdown("Year"), "2030")
      await shows(["December 2030"])
      expect(dropdown("Year").value).toBe("2030")
      expect(text("[role=status]")).toBe("December 2030")
      expect(document.querySelector("[aria-label='Go to the Next Month']")?.getAttribute("aria-disabled")).toBe("true")
    })
  })

  describe("keyboard", () => {
    it("moves by day, week and month, and picks with Enter", async () => {
      mounted = await mount(example({}))
      document.querySelector<HTMLElement>("[aria-label='Go to the Next Month']")!.focus()
      await userEvent.keyboard("{Tab}")
      await focuses("2026-07-15")
      await userEvent.keyboard("{ArrowRight}")
      await focuses("2026-07-16")
      await userEvent.keyboard("{ArrowDown}")
      await focuses("2026-07-23")
      await userEvent.keyboard("{Home}")
      await focuses("2026-07-19")
      await userEvent.keyboard("{End}")
      await focuses("2026-07-25")
      await userEvent.keyboard("{Enter}")
      await selects("2026-07-25")
      await userEvent.keyboard("{ArrowDown}")
      await focuses("2026-08-01")
      await shows(["August 2026"], "2026-08-01")
      await userEvent.keyboard("{PageUp}")
      await focuses("2026-07-01")
      await userEvent.keyboard("{Shift>}{PageDown}{/Shift}")
      await focuses("2027-07-01")
      await userEvent.keyboard(" ")
      await selects("2027-07-01")
      // One tab stop: the day that has focus.
      expect(document.querySelectorAll("td > [tabindex='0']")).toHaveLength(1)
    })

    it("passes over disabled days, and stays where every day it could reach is disabled", async () => {
      mounted = await mount(example({ disabled: [{ dayOfWeek: [0, 6] }, utc("2026-07-22")] }))
      button("2026-07-17").focus()
      await userEvent.keyboard("{ArrowRight}")
      await focuses("2026-07-20")
      expect(button("2026-07-18").disabled).toBe(true)
      expect(getComputedStyle(button("2026-07-18")).opacity).toBe("0.64")
      await userEvent.keyboard("{ArrowRight}{ArrowRight}")
      await focuses("2026-07-23")
      await userEvent.keyboard("{Home}")
      await mounted.settle()
      await focuses("2026-07-23")
      await userEvent.keyboard("{Enter}")
      await selects("2026-07-23")
    })

    it("moves by a month and a year with Shift and the arrow keys", async () => {
      mounted = await mount(example({}))
      button("2026-07-21").focus()
      await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
      await focuses("2026-08-21")
      await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}")
      await focuses("2027-08-21")
      await shows(["August 2027"], "2027-08-01")
      await userEvent.keyboard("{Shift>}{ArrowUp}{ArrowLeft}{/Shift}")
      await focuses("2026-07-21")
      await shows(["July 2026"])
    })

    it("moves through the months the Model holds", async () => {
      mounted = await mount(ControlledMonth, { follows: true })
      button("2026-07-31").focus()
      await userEvent.keyboard("{ArrowRight}")
      await focuses("2026-08-01")
      await shows(["August 2026"])
      await userEvent.keyboard("{PageUp}{ArrowDown}")
      await focuses("2026-07-08")
      expect(document.querySelectorAll("td[data-focused]")).toHaveLength(1)
    })

    it("keeps focus in the calendar when the Model refuses the month, and gives it up on a click elsewhere", async () => {
      mounted = await mount(ControlledMonth, { follows: false })
      button("2026-07-30").focus()
      await userEvent.keyboard("{PageDown}")
      // The tab stop: today.
      await focuses("2026-07-15")
      await userEvent.keyboard("{PageDown}")
      await mounted.settle()
      await focuses("2026-07-15")
      await userEvent.click(document.body, { position: { x: 700, y: 600 } })
      await eventually(() => expect(document.querySelector("td[data-focused]")).toBeNull())
      await mounted.settle()
      expect(document.activeElement).toBe(document.body)
    })

    it("doesn't pass startMonth and endMonth", async () => {
      mounted = await mount(example({ startMonth: utc("2026-07-01"), endMonth: utc("2026-07-01") }))
      button("2026-07-30").focus()
      await userEvent.keyboard("{ArrowDown}")
      await focuses("2026-07-31")
      await userEvent.keyboard("{PageUp}")
      await focuses("2026-07-01")
      await shows(["July 2026"])
    })

    it("follows the direction, and starts on the selected day with autoFocus", async () => {
      mounted = await mount(example({ dir: "rtl", autoFocus: true }, { date: utc("2026-07-21") }))
      await focuses("2026-07-21")
      await userEvent.keyboard("{ArrowRight}")
      await focuses("2026-07-20")
    })
  })

  it("reports what happens to its days and its navigation", async () => {
    mounted = await mount(EventLog)
    const reported = (events: ReadonlyArray<string>) => eventually(() => expect(text("#events")).toBe(events.join(", ")))
    await userEvent.hover(button("2026-07-15"))
    await userEvent.click(button("2026-07-15"))
    const clicked = ["enter 2026-07-15", "focus 2026-07-15", "select 2026-07-15", "click 2026-07-15 today"]
    await reported(clicked)
    await userEvent.keyboard("{ArrowRight}")
    const moved = [...clicked, "ArrowRight 2026-07-15", "blur 2026-07-15", "focus 2026-07-16"]
    await reported(moved)
    await userEvent.hover(document.querySelector("#events")!)
    await reported([...moved, "leave 2026-07-15"])
    await step("Next")
    await step("Previous")
    await reported([...moved, "leave 2026-07-15", "blur 2026-07-16", "next 2026-08-01", "previous 2026-07-01"])
  })

  it("speaks a language without a translation in its own dates and English names", async () => {
    mounted = await mount(example({ locale: "sw" }))
    expect(captions()).toEqual(["Julai 2026"])
    expect(button("2026-07-21").getAttribute("aria-label")).toBe("Jumanne, 21 Julai 2026")
    expect(document.querySelector("[aria-label='Go to the Next Month']")).not.toBeNull()
  })

  it("speaks the locale", async () => {
    mounted = await mount(example({ locale: { ...de, tag: "de-DE" }, showWeekNumber: true, captionLayout: "dropdown" }))
    const headers = Array.from(document.querySelectorAll("thead th"), (header) => header.textContent)
    expect(headers).toEqual(["", "Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"])
    expect(captions()).toEqual(["Juli 2026"])
    expect(text("tbody th")).toBe("27")
    expect(button("2026-07-21").getAttribute("aria-label")).toBe("Dienstag, 21. Juli 2026")
    expect(document.querySelector("[data-slot=calendar]")?.getAttribute("lang")).toBe("de-DE")
    expect(button("2026-07-15").getAttribute("aria-label")).toBe("Heute, Mittwoch, 15. Juli 2026")
    expect(Array.from(document.querySelectorAll("nav, nav button"), (part) => part.getAttribute("aria-label")))
      .toEqual(["Navigationsleiste", "Zum vorherigen Monat", "Zum nächsten Monat"])
  })

  it("speaks another region of a language", async () => {
    mounted = await mount(example({ locale: { ...es, tag: "es-MX", weekStartsOn: 0 } }))
    expect(Array.from(document.querySelectorAll("thead th"), (header) => header.textContent))
      .toEqual(["do", "lu", "ma", "mi", "ju", "vi", "sá"])
    expect(document.querySelector("[data-slot=calendar]")?.getAttribute("lang")).toBe("es-MX")
    expect(document.querySelector("[aria-label='Ir al mes siguiente']")).not.toBeNull()
  })

  it("takes a bare tag for its dates, with English names", async () => {
    mounted = await mount(example({ locale: "de-DE" }))
    expect(captions()).toEqual(["Juli 2026"])
    expect(document.querySelector("thead th")?.textContent).toBe("Mo")
    expect(document.querySelector("[aria-label='Go to the Next Month']")).not.toBeNull()
  })

  it("takes the day a date is on in its own time zone, and answers with midnight UTC of the picked day", async () => {
    const zoned = (time: string, zone: string) => DateTime.makeZonedUnsafe(time, { timeZone: zone })
    const Zoned = Html.component({
      name: "Zoned",
      model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc) }),
      message: Message
    }).make({
      init: () => ({ date: null }),
      update: { PickedDate: ($, { date }) => $.evolve({ date }), PickedDates: ($) => $.model, PickedRange: ($) => $.model, ChangedMonth: ($) => $.model },
      view: (h, model) =>
        h.div.children(
          h.output.attr("id", "selected").children(iso(model.date)),
          Calendar(h, {
            today: zoned("2026-07-15T12:00:00Z", "Pacific/Kiritimati"),
            defaultMonth: zoned("2026-08-01T03:00:00Z", "America/Los_Angeles"),
            selected: model.date ?? zoned("2026-07-20T23:30:00Z", "Asia/Tokyo"),
            disabled: [
              zoned("2026-07-10T02:00:00Z", "America/Los_Angeles"),
              { after: zoned("2026-07-28T20:00:00Z", "Asia/Tokyo") }
            ],
            onSelect: (date) => Message.PickedDate({ date })
          })
        )
    })
    mounted = await mount(Zoned)
    expect(captions()).toEqual(["July 2026"])
    const days = (selector: string) => Array.from(document.querySelectorAll(selector), (day) => day.getAttribute("data-day"))
    expect(days("[data-today]")).toEqual(["2026-07-16"])
    expect(days("[data-selected]")).toEqual(["2026-07-21"])
    expect(days("[data-disabled]").slice(0, 2)).toEqual(["2026-07-09", "2026-07-30"])
    await press("2026-07-22")
    await selects("2026-07-22")
    expect(days("[data-selected]")).toEqual(["2026-07-22"])
  })

  it("picks a range over a turn of the page, and Tab goes back into the days", async () => {
    mounted = await mount(example({ mode: "range" }))
    await press("2026-07-29")
    await selects("2026-07-29/2026-07-29")
    await step("Next")
    await step("Next")
    await shows(["September 2026"], "2026-09-01")
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Go to the Next Month")
    // Nothing is selected in September: Tab reaches its first day.
    await userEvent.keyboard("{Tab}")
    await focuses("2026-09-01")
    await userEvent.keyboard("{ArrowRight}{Enter}")
    await selects("2026-07-29/2026-09-02")
    await eventually(() => expect(document.querySelectorAll("[data-selected]:not([data-outside])")).toHaveLength(2))
    await step("Previous")
    await shows(["August 2026"], "2026-08-01")
    // From July 30th to September 1st, all in August's grid.
    expect(document.querySelectorAll("td.range-middle")).toHaveLength(34)
  })

  it("moves by weeks that start on Monday and on Saturday", async () => {
    for (const [weekStartsOn, first, last] of [[1, "2026-07-13", "2026-07-19"], [6, "2026-07-11", "2026-07-17"]] as const) {
      mounted = await mount(example({ weekStartsOn }))
      expect(cell(first).matches(":first-child")).toBe(true)
      button("2026-07-15").focus()
      await userEvent.keyboard("{Home}")
      await focuses(first)
      await userEvent.keyboard("{End}")
      await focuses(last)
      await mounted.unmount()
    }
  })

  it("keeps to the last day of a shorter month, in a leap year and in a common one", async () => {
    for (const [from, to] of [["2028-01-31", "2028-02-29"], ["2027-01-31", "2027-02-28"]] as const) {
      mounted = await mount(example({ defaultMonth: utc(from) }))
      button(from).focus()
      await userEvent.keyboard("{PageDown}")
      await focuses(to)
      await userEvent.keyboard("{ArrowRight}")
      await focuses(`${to.slice(0, 4)}-03-01`)
      await mounted.unmount()
    }
  })

  it("names its parts for a screen reader", async () => {
    mounted = await mount(example({ mode: "range", showWeekNumber: true, disabled: utc("2026-07-17") }))
    const table = document.querySelector("table")!
    expect([table.getAttribute("role"), table.getAttribute("aria-label"), table.getAttribute("aria-multiselectable")])
      .toEqual(["grid", "July 2026", "true"])
    expect(document.querySelector("[role=status]")?.getAttribute("aria-live")).toBe("polite")
    expect(document.querySelector("tbody [role=rowheader]")?.getAttribute("aria-label")).toBe("Week 27")
    expect(Array.from(document.querySelectorAll("thead th"), (header) => header.getAttribute("aria-label")).slice(0, 3))
      .toEqual(["Week Number", "Sunday", "Monday"])
    expect(button("2026-07-15").getAttribute("aria-label")).toBe("Today, Wednesday, July 15th, 2026")
    await press("2026-07-15")
    await eventually(() =>
      expect(button("2026-07-15").getAttribute("aria-label")).toBe("Today, Wednesday, July 15th, 2026, selected")
    )
    await step("Next")
    await eventually(() => expect(text("[role=status]")).toBe("August 2026"))
  })

  // --- compositions -----------------------------------------------------------

  const DatePickerMessage = UiSchema.TaggedEnum({
    RequestedOpenDatePicker: {},
    RequestedCloseDatePicker: {},
    PickedDate: { date: Schema.NullOr(Schema.DateTimeUtc) }
  })

  // coss's date picker that closes once a day is picked (p-date-picker-6).
  const DatePicker = Html.component({
    name: "DatePicker",
    model: Schema.Struct({ open: Schema.Boolean, date: Schema.NullOr(Schema.DateTimeUtc) }),
    message: DatePickerMessage
  }).make({
    init: () => ({ open: false, date: null }),
    update: {
      RequestedOpenDatePicker: ($) => $.evolve({ open: true }),
      RequestedCloseDatePicker: ($) => $.evolve({ open: false }),
      PickedDate: ($, { date }) => $.evolve({ open: false, date })
    },
    view: (h, model) =>
      Popover(h, {
        props: { open: model.open, sideOffset: 4 },
        onEmit: {
          RequestedOpen: () => DatePickerMessage.RequestedOpenDatePicker(),
          RequestedClose: () => DatePickerMessage.RequestedCloseDatePicker(),
          Settled: () => undefined
        },
        view: (popover) =>
          h.div.children(
            Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children(
              model.date === null ? "Pick a date" : iso(model.date)
            ),
            PopoverPopup(h, popover)?.children(
              Calendar(h, {
                today,
                defaultMonth: model.date ?? undefined,
                selected: model.date,
                onSelect: (date) => DatePickerMessage.PickedDate({ date })
              })
            )
          )
      })
  })

  it("is a date picker in a popover: opens, picks, closes, and opens at the picked month", async () => {
    mounted = await mount(DatePicker)
    const trigger = document.querySelector<HTMLElement>("[data-slot=popover-trigger]")!
    const calendar = () => document.querySelector<HTMLElement>("[data-slot=calendar]")
    expect(calendar()).toBeNull()

    await userEvent.click(trigger)
    await eventually(() => expect(calendar()).not.toBeNull())
    await eventually(() => {
      expect(calendar()!.getBoundingClientRect().top).toBeGreaterThan(trigger.getBoundingClientRect().bottom)
      expect(calendar()!.getBoundingClientRect().width).toBe(252)
    })

    await step("Next")
    await shows(["August 2026"])
    await press("2026-08-12")
    await eventually(() => expect(calendar()).toBeNull())
    expect(trigger.textContent).toBe("2026-08-12")

    await userEvent.click(trigger)
    await shows(["August 2026"])
    expect(cell("2026-08-12").getAttribute("data-selected")).toBe("true")

    await userEvent.keyboard("{Escape}")
    await eventually(() => expect(calendar()).toBeNull())
    await userEvent.click(trigger)
    // A press outside closes it once it is placed.
    await eventually(() =>
      expect(calendar()!.getBoundingClientRect().top).toBeGreaterThan(trigger.getBoundingClientRect().bottom)
    )
    await userEvent.click(document.body, { position: { x: 700, y: 600 } })
    await eventually(() => expect(calendar()).toBeNull())
    expect(trigger.textContent).toBe("2026-08-12")
  })

  const SelectCaptionMessage = UiSchema.TaggedEnum({
    RequestedOpenDropdown: { kind: Schema.Literals(["month", "year"]) },
    RequestedCloseDropdown: {},
    ChangedMonth: { month: Schema.DateTimeUtc }
  })

  // coss's calendar with a Select for the month and the year (p-calendar-5).
  const SelectCaption = Html.component({
    name: "SelectCaption",
    model: Schema.Struct({
      dropdown: Schema.NullOr(Schema.Literals(["month", "year"])),
      month: Schema.DateTimeUtc
    }),
    message: SelectCaptionMessage
  }).make({
    init: () => ({ dropdown: null, month: today }),
    update: {
      RequestedOpenDropdown: ($, { kind }) => $.evolve({ dropdown: kind }),
      RequestedCloseDropdown: ($) => $.evolve({ dropdown: null }),
      ChangedMonth: ($, { month }) => $.evolve({ month })
    },
    view: (h, model) =>
      Calendar(h, {
        today,
        captionLayout: "dropdown",
        startMonth: utc("2024-01-01"),
        endMonth: utc("2030-12-01"),
        month: model.month,
        onMonthChange: (month) => SelectCaptionMessage.ChangedMonth({ month }),
        components: {
          Dropdown: ({ ariaLabel, kind, onChange, options, value }) =>
            Select(h, {
              key: kind,
              props: {
                ...selectDefaults,
                open: model.dropdown === kind,
                value: String(value),
                items: options.map((option) => ({ ...option, value: String(option.value) }))
              },
              onEmit: {
                Picked: ({ value }) => onChange(Number(value)),
                RequestedOpen: () => SelectCaptionMessage.RequestedOpenDropdown({ kind }),
                RequestedClose: () => SelectCaptionMessage.RequestedCloseDropdown(),
                Settled: () => undefined
              },
              view: (select) =>
                h.div.children(
                  SelectTrigger(h, select, { class: "min-w-none" }).attr("aria-label", ariaLabel)
                    .children(SelectValue(h, select)),
                  SelectPopup(h, select)?.children(
                    options.map((option) =>
                      SelectItem(h, select, { value: String(option.value) }).children(option.label)
                    )
                  )
                )
            })
        }
      })
  })

  it("takes a Select for its dropdowns", async () => {
    mounted = await mount(SelectCaption)
    const pick = async (name: string, label: string) => {
      await userEvent.click(document.querySelector(`[aria-label='Choose the ${name}']`)!)
      const item = () =>
        Array.from(document.querySelectorAll("[data-slot=select-item]")).find((node) => node.textContent === label)
      await eventually(() => {
        const box = item()!.getBoundingClientRect()
        expect(item()!.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))).toBe(true)
      })
      await userEvent.click(item()!)
      await eventually(() => expect(document.querySelector("[data-slot=select-item]")).toBeNull())
    }
    await pick("Month", "Sep")
    await shows(["September 2026"])
    await pick("Year", "2028")
    await shows(["September 2028"])
  })
})
