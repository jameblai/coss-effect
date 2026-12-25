import { Button } from "#ui/button"
import { type CalendarOptions, CalendarRoot } from "#ui/calendar"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar, DatePicker, Popover, RangeCalendar } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const utc = (day: string): DateTime.Utc => DateTime.makeUnsafe(`${day}T00:00:00Z`)
const today = utc("2026-07-15")
const iso = (date: DateTime.Utc | null): string => date === null ? "none" : DateTime.formatIsoDateUtc(date)

const DueDateMessage = UiSchema.TaggedEnum({
  PickedDueDate: { date: Schema.DateTimeUtc },
  RequestedDueMonth: { month: Schema.DateTimeUtc }
})

interface DueDateProps {
  readonly months?: number
  readonly min?: DateTime.Utc
  readonly max?: DateTime.Utc
  readonly unavailable?: ReadonlyArray<DateTime.Utc>
  readonly locale?: string
  readonly disabled?: boolean
}

type GoTo = (payload: { readonly month: DateTime.Utc }) => typeof DueDateMessage.Type

/** A calendar whose date and month live in a Model, with the date written next to it. */
const dueDate = (
  props: DueDateProps = {},
  look: CalendarOptions<never> | ((goTo: GoTo) => CalendarOptions<typeof DueDateMessage.Type>) = {},
  initial: DateTime.Utc | null = null
) =>
  Html.component({
    name: "DueDate",
    model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc }),
    message: DueDateMessage
  }).make({
    init: () => ({ date: initial, month: today }),
    update: {
      PickedDueDate: ($, { date }) => $.evolve({ date }),
      RequestedDueMonth: ($, { month }) => $.evolve({ month })
    },
    view: (h, model) => {
      const goTo: GoTo = ({ month }) => DueDateMessage.RequestedDueMonth({ month })
      const options: CalendarOptions<typeof DueDateMessage.Type> = typeof look === "function" ? look(goTo) : look
      return Calendar(h, {
        props: { value: model.date, month: model.month, today, locale: "en-US", ...props },
        onEmit: {
          Picked: ({ date }) => DueDateMessage.PickedDueDate({ date }),
          RequestedMonth: goTo
        },
        view: (calendar) => h.div.children(h.output.children(iso(model.date)), CalendarRoot(h, calendar, options))
      })
    }
  })

const StayRange = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })

const StayMessage = UiSchema.TaggedEnum({
  PickedStay: { stay: StayRange },
  RequestedStayMonth: { month: Schema.DateTimeUtc }
})

const Stay = Html.component({
  name: "Stay",
  model: Schema.Struct({ stay: Schema.NullOr(StayRange), month: Schema.DateTimeUtc }),
  message: StayMessage
}).make({
  init: () => ({ stay: null, month: today }),
  update: {
    PickedStay: ($, { stay }) => $.evolve({ stay }),
    RequestedStayMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    RangeCalendar(h, {
      props: { value: model.stay, month: model.month, months: 2, today, locale: "en-US" },
      onEmit: {
        Picked: ({ end, start }) => StayMessage.PickedStay({ stay: { start, end } }),
        RequestedMonth: ({ month }) => StayMessage.RequestedStayMonth({ month })
      },
      view: (calendar) =>
        h.div.children(
          h.output.children(model.stay === null ? "none" : `${iso(model.stay.start)}/${iso(model.stay.end)}`),
          CalendarRoot(h, calendar)
        )
    })
})

const day = (label: string): HTMLButtonElement =>
  document.querySelector<HTMLButtonElement>(`td button[aria-label*="${label}, 2026"]:not([data-outside-month])`)!
const press = (label: string) => userEvent.click(day(label))
const named = (name: string): HTMLElement => document.querySelector<HTMLElement>(`[aria-label="${name}"]`)!
/** The name of each grid, as a screen reader says it. */
const months = () =>
  Array.from(
    document.querySelectorAll("table"),
    (grid) => document.getElementById(grid.getAttribute("aria-labelledby")!)?.textContent
  )
const eventually = (assertion: () => void) => vi.waitFor(assertion, { timeout: 5000 })
const picks = (value: string) => eventually(() => expect(document.querySelector("output")?.textContent).toBe(value))
const shows = (...titles: ReadonlyArray<string>) => eventually(() => expect(months()).toEqual(titles))
const focuses = (label: string) => eventually(() => expect(document.activeElement).toBe(day(label)))

describe("calendar", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  it("picks the pressed day", async () => {
    mounted = await mount(dueDate())
    await press("July 21")
    await picks("2026-07-21")
    expect(day("July 21").closest("td")!.getAttribute("aria-selected")).toBe("true")
    await press("July 22")
    await picks("2026-07-22")
    expect(document.querySelectorAll("td [data-selected]").length).toBe(1)
  })

  it("picks a day with the keyboard, over the end of a month", async () => {
    mounted = await mount(dueDate({}, {}, utc("2026-07-30")))
    named("Next month").focus()
    await userEvent.keyboard("{Tab}")
    await focuses("July 30")
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await shows("August 2026")
    await focuses("August 1")
    await userEvent.keyboard("{ArrowDown}{Enter}")
    await picks("2026-08-08")
  })

  it("moves to the next and the previous month", async () => {
    mounted = await mount(dueDate())
    await userEvent.click(named("Next month"))
    await shows("August 2026")
    await userEvent.click(named("Previous month"))
    await userEvent.click(named("Previous month"))
    await shows("June 2026")
  })

  it("picks no unavailable day, and none before min or after max", async () => {
    mounted = await mount(dueDate({ min: utc("2026-07-08"), max: utc("2026-07-28"), unavailable: [utc("2026-07-21")] }))
    for (const label of ["July 7", "July 21", "July 29"]) {
      const box = day(label).getBoundingClientRect()
      await userEvent.click(document.body, { position: { x: box.x + box.width / 2, y: box.y + box.height / 2 } })
    }
    await press("July 8")
    await picks("2026-07-08")
    expect((named("Next month") as HTMLButtonElement).disabled).toBe(true)
  })

  it("draws six weeks, whose added days are picked and left by the arrow keys as any other", async () => {
    mounted = await mount(dueDate())
    const added = () => document.querySelector<HTMLElement>("tbody tr:nth-child(6) button[aria-label*='August 8']")!
    expect(document.querySelectorAll("tbody tr")).toHaveLength(6)
    await userEvent.click(added())
    await picks("2026-08-08")
    expect(added().hasAttribute("data-selected")).toBe(true)
    await userEvent.keyboard("{ArrowRight}")
    await shows("August 2026")
    await focuses("August 9")
  })

  it("moves on to the next month where the days of other months are left out", async () => {
    mounted = await mount(dueDate({}, { showOutsideDays: false, fixedWeeks: false }))
    expect(document.querySelectorAll("tbody tr")).toHaveLength(5)
    expect(document.querySelector<HTMLElement>("[data-outside-month]")!.checkVisibility()).toBe(false)
    await press("July 31")
    await userEvent.keyboard("{ArrowRight}")
    await shows("August 2026")
    await focuses("August 1")
  })

  it("picks a range over two months, with the mouse", async () => {
    mounted = await mount(Stay)
    await shows("July 2026", "August 2026")
    await press("August 4")
    await userEvent.hover(day("July 30"))
    // The days between show before the second press.
    await eventually(() => expect(getComputedStyle(day("August 2")).borderRadius).toBe("0px"))
    expect(document.querySelector("output")!.textContent).toBe("none")
    await press("July 30")
    await picks("2026-07-30/2026-08-04")
  })

  it("picks a range with the keyboard", async () => {
    mounted = await mount(Stay)
    day("July 15").focus()
    await userEvent.keyboard("{Enter}{ArrowDown}")
    await focuses("July 22")
    await userEvent.keyboard("{Enter}")
    await picks("2026-07-15/2026-07-22")
  })

  it("names its buttons and its weekdays", async () => {
    const letters = () => Array.from(document.querySelectorAll("th"), (weekday) => weekday.textContent).join(" ")
    mounted = await mount(
      dueDate({ locale: "de-DE" }, { labels: { previous: "Voriger Monat", next: "Nächster Monat" } })
    )
    await userEvent.click(named("Nächster Monat"))
    await shows("August 2026")
    await userEvent.click(named("Voriger Monat"))
    await shows("Juli 2026")
    expect(letters()).toBe("Mo Di Mi Do Fr Sa So")
    await mounted.unmount()

    // Two letters are the same for every day in Arabic.
    mounted = await mount(dueDate({ locale: "ar-EG" }))
    expect(new Set(letters().split(" ")).size).toBe(7)
  })

  it("goes to the month and the year picked in the dropdowns, and no further than they reach", async () => {
    const dropdowns = {
      captionLayout: "dropdown",
      startMonth: utc("2026-02-10"),
      endMonth: utc("2030-10-31"),
      labels: { monthDropdown: "Month", yearDropdown: "Year" }
    } as const
    mounted = await mount(dueDate({ months: 2 }, (onMonthChange) => ({ ...dropdowns, onMonthChange })))
    const selects = () => Array.from(document.querySelectorAll("select"))
    expect(selects().map((select) => select.getAttribute("aria-label"))).toEqual(["Month", "Year", "Month", "Year"])
    await userEvent.selectOptions(selects()[0]!, "Sep")
    await shows("September 2026", "October 2026")
    // In the second month's caption: the calendar goes to the month before.
    await userEvent.selectOptions(selects()[2]!, "Dec")
    await shows("November 2026", "December 2026")
    expect(selects().map(({ value }) => value)).toEqual(["11", "2026", "12", "2026"])
    await userEvent.selectOptions(selects()[1]!, "2030")
    await shows("October 2030", "November 2030")
    await userEvent.selectOptions(selects()[1]!, "2026")
    await userEvent.selectOptions(selects()[0]!, "Feb")
    await shows("February 2026", "March 2026")
    await mounted.unmount()

    mounted = await mount(dueDate({ disabled: true }, (onMonthChange) => ({ ...dropdowns, onMonthChange })))
    expect(selects().map(({ disabled }) => disabled)).toEqual([true, true])
  })

  it("puts the year first and writes the digits as the language does", async () => {
    const dropdowns = (locale: string) => (onMonthChange: GoTo) =>
      ({
        captionLayout: "dropdown",
        startMonth: utc("2026-01-01"),
        endMonth: utc("2027-12-01"),
        locale,
        onMonthChange
      }) as const
    const shown = () => Array.from(document.querySelectorAll("select"), (select) => select.selectedOptions[0]!.text)
    mounted = await mount(dueDate({ locale: "ja-JP" }, dropdowns("ja-JP")))
    expect(shown()).toEqual(["2026", "7月"])
    await mounted.unmount()
    mounted = await mount(dueDate({ locale: "fa-IR" }, dropdowns("fa-IR")))
    // Of the Gregorian calendar, as the days are.
    expect(shown().join(" ")).toContain("۲۰۲۶")
  })

  it("names each week by its number, and picks past it with the keys", async () => {
    mounted = await mount(dueDate({}, { showWeekNumber: true, labels: { weekNumber: (week) => `KW ${week}` } }))
    const weeks = Array.from(document.querySelectorAll<HTMLElement>("tbody [role=rowheader]"))
    expect(weeks.map((week) => week.textContent)).toEqual(["27", "28", "29", "30", "31", "32"])
    expect(weeks[0]!.ariaLabel).toBe("KW 27")
    expect(document.querySelector("thead th")!.ariaLabel).toBe("Week number")
    day("July 18").focus()
    await userEvent.keyboard("{ArrowRight}{Home}{Enter}")
    await picks("2026-07-19")
  })

  it("turns all its months at once when the Model moves by as many (pagedNavigation)", async () => {
    const PageMessage = UiSchema.TaggedEnum({ RequestedPage: { month: Schema.DateTimeUtc } })
    const Pages = Html.component({
      name: "Pages",
      model: Schema.Struct({ month: Schema.DateTimeUtc }),
      message: PageMessage
    }).make({
      init: () => ({ month: utc("2026-07-01") }),
      update: {
        RequestedPage: ($, { month }) => {
          const months = DateTime.isGreaterThan(month, $.model.month) ? 1 : -1
          return $.evolve({ month: DateTime.add(month, { months }) })
        }
      },
      view: (h, model) =>
        Calendar(h, {
          props: { value: null, month: model.month, months: 2, today, locale: "en-US" },
          onEmit: { Picked: () => undefined, RequestedMonth: ({ month }) => PageMessage.RequestedPage({ month }) },
          view: (calendar) => CalendarRoot(h, calendar)
        })
    })
    mounted = await mount(Pages)
    await userEvent.click(named("Next month"))
    await shows("September 2026", "October 2026")
    await userEvent.click(named("Previous month"))
    await shows("July 2026", "August 2026")
    day("August 31").focus()
    await userEvent.keyboard("{ArrowRight}")
    await shows("September 2026", "October 2026")
    await focuses("September 1")
  })

  it("moves between months from a caption of its own, whose title still names the grid", async () => {
    const YearMessage = UiSchema.TaggedEnum({ PickedYear: { year: Schema.Number } })
    const YearCaption = Html.component({
      name: "YearCaption",
      model: Schema.Struct({ month: Schema.DateTimeUtc }),
      message: YearMessage
    }).make({
      init: () => ({ month: today }),
      update: { PickedYear: ($, { year }) => $.evolve({ month: DateTime.setPartsUtc($.model.month, { year }) }) },
      view: (h, model) =>
        Calendar(h, {
          props: { value: null, month: model.month, today, locale: "en-US" },
          onEmit: { Picked: () => undefined, RequestedMonth: () => undefined },
          view: (calendar) =>
            CalendarRoot(h, calendar, {
              caption: ({ month }) => [
                h.select.attr("aria-label", "Year").value(String(DateTime.getPartUtc(month, "year")))
                  .on("change", ({ value }) => YearMessage.PickedYear({ year: Number(value) }))
                  .children(["2026", "2027"].map((year) => h.option.attr("value", year).children(year)))
              ]
            })
        })
    })
    mounted = await mount(YearCaption)
    await shows("July 2026")
    await userEvent.selectOptions(named("Year"), "2027")
    await shows("July 2027")
  })

  it("fades the focus ring of the selected day in, and of no other", async () => {
    mounted = await mount(dueDate({}, {}, utc("2026-07-21")), {}, { motion: true })
    const runs: Array<string> = []
    document.addEventListener(
      "transitionrun",
      (event) => runs.push(`${(event.target as HTMLElement).textContent} ${event.propertyName}`)
    )
    named("Next month").focus()
    await userEvent.keyboard("{Tab}")
    await focuses("July 21")
    await eventually(() => expect(runs).toEqual(["21 box-shadow"]))
    await userEvent.keyboard("{ArrowRight}")
    await focuses("July 22")
    // The ring of the 21st fades out again.
    await eventually(() => expect(runs).toEqual(["21 box-shadow", "21 box-shadow"]))
  })
})

const DepartureMessage = UiSchema.TaggedEnum({
  RequestedOpenDeparture: {},
  RequestedCloseDeparture: {},
  PickedDeparture: { date: Schema.NullOr(Schema.DateTimeUtc) },
  RequestedDepartureMonth: { month: Schema.DateTimeUtc }
})

const DepartureModel = Schema.Struct({
  open: Schema.Boolean,
  date: Schema.NullOr(Schema.DateTimeUtc),
  month: Schema.DateTimeUtc
})

const departure = Html.component({ name: "Departure", model: DepartureModel, message: DepartureMessage })

type DepartureOptions = Parameters<typeof departure.make>[0]
const state: Pick<DepartureOptions, "init" | "update"> = {
  init: () => ({ open: false, date: null, month: today }),
  update: {
    RequestedOpenDeparture: ($) => $.evolve({ open: true }),
    RequestedCloseDeparture: ($) => $.evolve({ open: false }),
    PickedDeparture: ($, { date }) => $.evolve({ date, open: false }),
    RequestedDepartureMonth: ($, { month }) => $.evolve({ month })
  }
}

const inPopover = departure.make({
  ...state,
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, ...popoverDefaults },
      onEmit: {
        RequestedOpen: () => DepartureMessage.RequestedOpenDeparture(),
        RequestedClose: () => DepartureMessage.RequestedCloseDeparture(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.class("flex h-[40rem] items-start").children(
          h.output.children(iso(model.date)),
          Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Departure"),
          PopoverPopup(h, popover)?.children(
            Calendar(h, {
              props: { value: model.date, month: model.month, today, locale: "en-US" },
              onEmit: {
                Picked: ({ date }) => DepartureMessage.PickedDeparture({ date }),
                RequestedMonth: ({ month }) => DepartureMessage.RequestedDepartureMonth({ month })
              },
              view: (calendar) => CalendarRoot(h, calendar)
            })
          )
        )
    })
})

const inDatePicker = departure.make({
  ...state,
  view: (h, model) =>
    DatePicker(h, {
      props: { value: model.date, open: model.open, month: model.month, today, locale: "en-US" },
      onEmit: {
        RequestedOpen: () => DepartureMessage.RequestedOpenDeparture(),
        RequestedClose: () => DepartureMessage.RequestedCloseDeparture(),
        Picked: ({ date }) => DepartureMessage.PickedDeparture({ date }),
        RequestedMonth: ({ month }) => DepartureMessage.RequestedDepartureMonth({ month })
      },
      view: (picker) =>
        h.div.children(
          h.output.children(iso(model.date)),
          picker.input(h.input).attr("aria-label", "Departure"),
          Button(h, { element: picker.trigger(h.button), variant: "outline" }).children("Departure"),
          picker.positioner(h.div).children(
            picker.popup(h.div.attr("aria-label", "Departure")).children(CalendarRoot(h, picker))
          )
        )
    })
})

describe("date picker", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const cases = { "a popover": inPopover, "the kit's DatePicker": inDatePicker }
  for (const [name, component] of Object.entries(cases)) {
    it(`in ${name}: opens below its button, turns to the next month, picks and closes`, async () => {
      mounted = await mount(component)
      const trigger = document.querySelector<HTMLElement>("[data-slot=button], button")!
      const visible = () => document.querySelector("[data-slot=calendar]")?.checkVisibility() ?? false
      expect(visible()).toBe(false)
      await userEvent.click(trigger)
      await eventually(() => {
        const box = document.querySelector("[data-slot=calendar]")!.getBoundingClientRect()
        expect(box.top).toBeGreaterThan(trigger.getBoundingClientRect().top)
        expect(box.width).toBe(252)
      })
      await userEvent.click(named("Next month"))
      await shows("August 2026")
      await press("August 12")
      await picks("2026-08-12")
      await eventually(() => expect(visible()).toBe(false))
      await userEvent.click(trigger)
      await eventually(() => expect(day("August 12")?.hasAttribute("data-selected")).toBe(true))
      await userEvent.keyboard("{Escape}")
      await eventually(() => expect(visible()).toBe(false))
    })
  }
})
