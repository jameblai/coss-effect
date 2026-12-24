import { Button as CossButton } from "@coss/ui/components/button"
import { Calendar as CossCalendar } from "@coss/ui/components/calendar"
import {
  InputGroup as CossInputGroup,
  InputGroupAddon as CossInputGroupAddon,
  InputGroupInput as CossInputGroupInput
} from "@coss/ui/components/input-group"
import {
  Popover as CossPopover,
  PopoverPopup as CossPopoverPopup,
  PopoverTrigger as CossPopoverTrigger
} from "@coss/ui/components/popover"
import {
  Select as CossSelect,
  SelectButton as CossSelectButton,
  SelectPopup as CossSelectPopup,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import { type DateRange, DayButton as CossDayButton } from "@daypicker/react"
import { DateTime } from "effect"
import type { Html } from "effect/ui/html"
import { Calendar, Popover, RangeCalendar, Select } from "effect/ui/kit"
import { CalendarIcon as CossCalendarIcon } from "lucide-react"
import { type ComponentProps, type ReactNode, useState } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { type CalendarOptions, CalendarRoot } from "#ui/calendar"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { PopoverPopup, PopoverTrigger } from "#ui/popover"
import { SelectButton, selectDefaults, SelectTrigger, SelectValue } from "#ui/select"
// By path, so the dev server serves it as it is: prebundling it on first use would reload the page under the tests.
import * as germanModule from "../../node_modules/@daypicker/react/dist/esm/locale/de.js"
import { parity } from "../support/parity.tsx"

// Its types re-export a package that isn't installed.
const cossGerman = (germanModule as { readonly de?: unknown }).de

// The same day on both sides: local midnight for the reference, midnight UTC for the port.
const js = (day: string): Date => new Date(`${day}T00:00:00`)
const utc = (day: string): DateTime.Utc => DateTime.makeUnsafe(`${day}T00:00:00Z`)

const today = "2026-07-15"
const ignore = () => undefined
const calendarEvents = { Picked: ignore, RequestedMonth: ignore }

type ReferenceProps = Record<string, unknown>
// The reference writes its locale as `lang` on the calendar. The kit leaves the language to the page, which is "en" here.
const Reference = (props: ReferenceProps) => (
  <CossCalendar {...({ today: js(today), lang: "en", onSelect: ignore, ...props } as ComponentProps<typeof CossCalendar>)} />
)

type Days = readonly [first: string, last: string]
type SharedProps = Omit<ComponentPropsOf<typeof Calendar>, "value" | "month" | "today">
type ComponentPropsOf<C> = C extends (h: never, options: infer O) => unknown
  ? O extends { readonly props: infer P } ? P : never
  : never

interface Shown {
  readonly key?: string
  /** One day for the kit's `Calendar`, two for its `RangeCalendar`. */
  readonly value?: string | Days | undefined
  readonly month?: string
  readonly today?: string
  readonly props?: Partial<SharedProps>
  readonly options?: CalendarOptions<never>
}

const calendar = (h: Html.H<never>, shown: Shown) => {
  const { options, props, value } = shown
  const shared = {
    today: utc(shown.today ?? today),
    month: utc(shown.month ?? shown.today ?? today),
    locale: "en-US",
    ...props
  }
  return typeof value === "string" || value === undefined
    ? Calendar(h, {
      props: { value: value === undefined ? null : utc(value), ...shared },
      onEmit: calendarEvents,
      view: (calendar) => CalendarRoot(h, calendar, options)
    })
    : RangeCalendar(h, {
      props: { value: { start: utc(value[0]), end: utc(value[1]) }, ...shared },
      onEmit: calendarEvents,
      view: (calendar) => CalendarRoot(h, calendar, options)
    })
}

/** The reference's props for the same selection, month and day. */
const referenceProps = ({ month, options, today: now, value }: Shown): ReferenceProps => ({
  ...(typeof value === "string" ? { selected: js(value) } : {}),
  ...(Array.isArray(value) ? { mode: "range", selected: { from: js(value[0]), to: js(value[1]) } } : {}),
  ...(now === undefined ? {} : { today: js(now) }),
  ...(month === undefined ? {} : { month: js(month) }),
  ...(options?.class === undefined ? {} : { className: options.class }),
  ...(options?.classNames === undefined ? {} : { classNames: options.classNames }),
  ...(options?.fixedWeeks === undefined ? {} : { fixedWeeks: options.fixedWeeks }),
  ...(options?.showOutsideDays === undefined ? {} : { showOutsideDays: options.showOutsideDays })
})

/** The same calendar on both sides. `reference` adds what the reference calls otherwise. */
const compare = (
  shown: Shown,
  reference: ReferenceProps = {},
  interact?: (body: HTMLElement) => Promise<void>
) =>
  parity({
    reference: <Reference {...referenceProps(shown)} {...reference} />,
    effect: (h) => calendar(h, shown),
    interact
  })

const same = async (...options: Parameters<typeof compare>) => {
  const result = await compare(...options)
  expect(result.pixels).toEqual([])
  expect(result.rendered).toEqual([])
}

/** The button of a day of the shown month, by its number. */
const dayButton = (body: HTMLElement, number: number): HTMLElement =>
  Array.from(body.querySelectorAll<HTMLElement>("td button")).filter((button) => button.textContent === String(number))
    .find((button) => !button.matches("[data-outside] *, [data-outside-month]"))!

afterEach(async () => {
  document.documentElement.classList.remove("dark")
  await page.viewport(1280, 800)
})

const themes = ["light", "dark"] as const
const inTheme = (theme: typeof themes[number]) => {
  document.documentElement.classList.toggle("dark", theme === "dark")
}

describe("calendar: one date", () => {
  it("nothing selected (docs usage)", () => same({}))

  for (const theme of themes) {
    it(`today selected (p-calendar-1), ${theme}`, () => {
      inTheme(theme)
      return same({ value: today })
    })

    it(`another day selected, ${theme}`, () => {
      inTheme(theme)
      return same({ value: "2026-07-21" })
    })
  }

  it("a day of the next month selected", () => same({ value: "2026-08-05", month: "2026-07-01" }))
})

describe("calendar: a range", () => {
  for (const theme of themes) {
    it(`over days of the next month and today (p-calendar-3), ${theme}`, () => {
      inTheme(theme)
      return same({ value: ["2026-07-10", "2026-08-04"] })
    })
  }

  it("from today", () => same({ value: [today, "2026-07-21"] }))
  it("up to today", () => same({ value: ["2026-07-07", today] }))
  it("of one day", () => same({ value: ["2026-07-10", "2026-07-10"] }))
  it("that starts before the shown month", () => same({ value: ["2026-06-20", "2026-07-04"] }))

  it("in progress: its first day pressed", async () => {
    const Uncontrolled = () => {
      const [selected, setSelected] = useState<DateRange | undefined>()
      return <Reference mode="range" onSelect={setSelected} selected={selected} />
    }
    const result = await parity({
      reference: <Uncontrolled />,
      effect: (h) =>
        RangeCalendar(h, {
          props: { value: null, month: utc(today), today: utc(today), locale: "en-US" },
          onEmit: calendarEvents,
          view: (calendar) => CalendarRoot(h, calendar)
        }),
      interact: (body) => userEvent.click(dayButton(body, 9))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in progress: the committed range gives way to the one being picked", async () => {
    const result = await parity({
      reference: <Reference mode="range" selected={{ from: js("2026-07-20"), to: js("2026-07-23") }} />,
      effect: (h) => calendar(h, { value: ["2026-07-06", "2026-07-08"] }),
      interact: async (body) => {
        const press = body.querySelector("[data-range-start]") !== null
        if (press) await userEvent.click(dayButton(body, 20))
        await userEvent.hover(dayButton(body, 23))
        if (!press) return
        await expect.poll(() => dayButton(body, 23).hasAttribute("data-range-end")).toBe(true)
        dayButton(body, 20).blur()
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})

describe("calendar: days", () => {
  for (const theme of themes) {
    it(`before min and after max disabled, ${theme}`, () => {
      inTheme(theme)
      return same(
        { props: { min: utc("2026-07-08"), max: utc("2026-07-28") } },
        { disabled: { before: js("2026-07-08"), after: js("2026-07-28") }, disableNavigation: true }
      )
    })
  }

  it("unavailable, in a range too (p-calendar-7)", async () => {
    const days = ["2026-07-07", today, "2026-07-22", "2026-07-29", "2026-08-03"]
    const shown = { props: { unavailable: days.map(utc) } }
    await same({ ...shown, value: "2026-07-21" }, { disabled: days.map(js) })
    await same({ ...shown, value: ["2026-07-21", "2026-08-05"] }, { disabled: days.map(js) })
  })

  it("the selected day unavailable, or out of min and max", async () => {
    for (const value of [today, "2026-07-21"]) {
      await same({ value, props: { unavailable: [utc(value)] } }, { disabled: js(value) })
      await same({ value, props: { min: utc("2026-07-24") } }, { disabled: { before: js("2026-07-24") } })
    }
  })

  it("the ends of a range unavailable", async () => {
    const value = [today, "2026-07-21"] as const
    await same({ value, props: { unavailable: value.map(utc) } }, { disabled: value.map(js) })
  })

  it("every day and the navigation disabled", async () => {
    await same({ value: "2026-07-21", props: { disabled: true } }, { disabled: true, disableNavigation: true })
    // Today is in both months' grids.
    await same(
      { value: ["2026-07-14", "2026-07-21"], today: "2026-08-01", month: "2026-07-01", props: { disabled: true, months: 2 } },
      { disabled: true, disableNavigation: true, numberOfMonths: 2 }
    )
  })

  it("without the days of other months, and without the fixed six weeks", async () => {
    await same({ value: "2026-08-02", month: today, options: { showOutsideDays: false } })
    await same({ value: ["2026-07-28", "2026-08-03"], options: { showOutsideDays: false } })
    await same({ options: { fixedWeeks: false } })
    await same({ options: { fixedWeeks: false, showOutsideDays: false } })
  })

  it("a month of four weeks, drawn as six and as four", async () => {
    await same({ month: "2026-02-10" })
    await same({ month: "2026-02-10", options: { fixedWeeks: false } })
  })

  for (const theme of themes) {
    it(`hovered: a day, the selected day, a day in a range, its end, a button of the navigation, ${theme}`, async () => {
      inTheme(theme)
      for (const number of [22, 21]) {
        await same({ value: "2026-07-21" }, {}, (body) => userEvent.hover(dayButton(body, number)))
      }
      for (const number of [22, 23]) {
        await same({ value: ["2026-07-21", "2026-07-23"] }, {}, (body) => userEvent.hover(dayButton(body, number)))
      }
      await same({}, {}, (body) => userEvent.hover(body.querySelector("nav button")!))
    })

    it(`with keyboard focus: the selected day and another, ${theme}`, async () => {
      inTheme(theme)
      const tabToDays = async (body: HTMLElement) => {
        body.querySelector<HTMLElement>("nav button:last-child")!.focus()
        await userEvent.keyboard("{Tab}")
        expect(document.activeElement).toBe(dayButton(body, 21))
      }
      await same({ value: "2026-07-21" }, {}, tabToDays)
      await same({ value: "2026-07-21" }, {}, async (body) => {
        await tabToDays(body)
        await userEvent.keyboard("{ArrowRight}")
      })
    })
  }
})

describe("calendar: look", () => {
  it("another cell size (p-calendar-2)", () =>
    same({ value: today, options: { class: "[--cell-size:--spacing(11)] sm:[--cell-size:--spacing(10)]" } }))

  it("on a small screen, with one month and with two", async () => {
    await page.viewport(400, 900)
    await same({ value: "2026-07-21" })
    await same({ value: "2026-07-21", props: { months: 2 }, options: { showOutsideDays: false } }, { numberOfMonths: 2 })
  })

  it("round days (p-calendar-9)", () =>
    same({ value: today, options: { classNames: { day_button: "rounded-full" } } }))

  it("a round range (p-calendar-10)", () =>
    same({
      value: [today, "2026-07-18"],
      options: {
        classNames: {
          day:
            "relative before:absolute before:inset-y-px before:inset-x-0 has-data-range-start:before:bg-linear-to-end before:from-transparent before:from-50% before:to-accent before:to-50% has-data-range-end:before:bg-linear-to-start",
          day_button: "rounded-full"
        }
      }
    }, {
      classNames: {
        day:
          "relative before:absolute before:inset-y-px before:inset-x-0 [&.range-start:not(.range-end):before]:bg-linear-to-end before:from-transparent before:from-50% before:to-accent before:to-50% [&.range-end:not(.range-start):before]:bg-linear-to-start",
        day_button:
          "rounded-full group-[.range-start:not(.range-end)]:rounded-e-full group-[.range-end:not(.range-start)]:rounded-s-full"
      }
    }))

  it("the navigation on the right (p-calendar-11)", () =>
    same({
      value: today,
      options: {
        classNames: { month_caption: "ms-0 me-[calc(var(--cell-size)*2)] justify-start", nav: "justify-end" }
      }
    }))

  it("classes on every other part", () =>
    same({
      value: today,
      options: {
        classNames: {
          months: "p-1",
          month: "p-1",
          caption_label: "text-lg",
          button_previous: "rounded-full bg-muted",
          button_next: "bg-muted",
          weekday: "text-sm",
          day: "bg-muted",
          day_button: "font-bold"
        }
      }
    }))

  it("right to left", () =>
    // The reference moves its keys by its `dir` prop, the kit reads the direction of the page.
    parity({
      reference: <div dir="rtl"><Reference dir="rtl" {...referenceProps({ value: ["2026-07-07", "2026-07-10"] })} /></div>,
      effect: (h) => h.div.attr("dir", "rtl").children(calendar(h, { value: ["2026-07-07", "2026-07-10"] }))
    }).then((result) => {
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    }))

  it("weeks from another day, and in another language", async () => {
    await same({ value: today, props: { firstDayOfWeek: 1 } }, { weekStartsOn: 1 })
    await same({ value: today, props: { locale: "de-DE" } }, { locale: cossGerman })
  })
})

describe("calendar: months and navigation", () => {
  it("two months without the days of others (p-calendar-22)", () =>
    same({
      value: [today, "2026-08-09"],
      props: { months: 2 },
      options: {
        classNames: {
          month:
            "relative first-of-type:before:hidden before:absolute max-sm:before:inset-x-2 max-sm:before:h-px max-sm:before:-top-2 sm:before:inset-y-2 sm:before:w-px before:bg-border sm:before:-left-4",
          months: "gap-8"
        },
        showOutsideDays: false
      }
    }, { numberOfMonths: 2 }))

  it("three months (p-calendar-23)", () =>
    same({
      value: [today, "2026-09-01"],
      props: { months: 3 },
      options: {
        classNames: {
          month:
            "relative first-of-type:before:hidden before:absolute max-md:before:inset-x-2 max-md:before:h-px max-md:before:-top-4 md:before:inset-y-2 md:before:w-px before:bg-border md:before:-left-4",
          months: "sm:flex-col md:flex-row gap-8"
        },
        showOutsideDays: false
      }
    }, { numberOfMonths: 3 }))

  // A day that two grids show can be picked in both of the reference's. The kit disables the one outside its month, and
  // a disabled day takes no pointer.
  it("two months, each with days of the other", async () => {
    const result = await compare({ props: { months: 2 } }, { numberOfMonths: 2 })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "calendar > div > div[1] > table > tbody > tr[5] > td[7] > button: pointer-events "auto" is "none"",
        "calendar > div > div[1] > table > tbody > tr[6] > td[1] > button: pointer-events "auto" is "none"",
        "calendar > div > div[1] > table > tbody > tr[6] > td[2] > button: pointer-events "auto" is "none"",
        "calendar > div > div[1] > table > tbody > tr[6] > td[3] > button: pointer-events "auto" is "none"",
        "calendar > div > div[1] > table > tbody > tr[6] > td[4] > button: pointer-events "auto" is "none"",
        "calendar > div > div[1] > table > tbody > tr[6] > td[5] > button: pointer-events "auto" is "none"",
        "calendar > div > div[1] > table > tbody > tr[6] > td[6] > button: pointer-events "auto" is "none"",
        "calendar > div > div[1] > table > tbody > tr[6] > td[7] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[1] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[2] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[3] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[4] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[5] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[6] > button: pointer-events "auto" is "none"",
      ]
    `)
  })

  it("a range over days that two months show", async () => {
    const result = await compare({
      value: ["2026-07-28", "2026-08-03"],
      props: { months: 2 },
      options: { fixedWeeks: false }
    }, { numberOfMonths: 2 })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "calendar > div > div[1] > table > tbody > tr[5] > td[7] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[1] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[2] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[3] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[4] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[5] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[6] > button: pointer-events "auto" is "none"",
      ]
    `)
  })

  it("a selected day that two months show", async () => {
    const result = await compare({
      value: "2026-08-01",
      month: "2026-07-01",
      props: { months: 2 },
      options: { fixedWeeks: false }
    }, { numberOfMonths: 2 })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "calendar > div > div[1] > table > tbody > tr[5] > td[7] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[1] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[2] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[3] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[4] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[5] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[6] > button: pointer-events "auto" is "none"",
      ]
    `)
  })

  it("today and an unavailable day that two months show", async () => {
    const result = await compare({
      today: "2026-08-01",
      month: "2026-07-01",
      props: { months: 2, unavailable: [utc("2026-07-31")] },
      options: { fixedWeeks: false }
    }, { numberOfMonths: 2, disabled: js("2026-07-31") })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "calendar > div > div[1] > table > tbody > tr[5] > td[7] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[1] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[2] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[3] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[4] > button: pointer-events "auto" is "none"",
        "calendar > div > div[2] > table > tbody > tr[1] > td[5] > button: pointer-events "auto" is "none"",
      ]
    `)
  })

  it("at the first and at the last month that can be reached", async () => {
    await same({ props: { min: utc("2026-07-01") }, options: { showOutsideDays: false } }, { startMonth: js("2026-07-01") })
    await same({ props: { max: utc("2026-07-31") }, options: { showOutsideDays: false } }, { endMonth: js("2026-07-01") })
  })
})

describe("calendar: what a caption and a day show", () => {
  it("a Select for the month and the year (p-calendar-5, p-calendar-14)", async () => {
    const classNames = { month_caption: "mx-0" }
    const values = { month: "Jul", year: "2026" } as const
    const Dropdown = ({ label }: { readonly label: string }) => (
      <CossSelect items={[{ label, value: label }]} value={label}>
        <CossSelectTrigger className="min-w-none"><CossSelectValue /></CossSelectTrigger>
        <CossSelectPopup />
      </CossSelect>
    )
    const result = await parity({
      reference: (
        <Reference
          captionLayout="dropdown"
          classNames={{ ...classNames, nav: "hidden", dropdowns: "gap-2" }}
          components={{
            Dropdown: (props: { readonly options?: Array<{ label: string; value: number }>; readonly value?: number }) => (
              <Dropdown label={props.options!.find(({ value }) => value === props.value)!.label} />
            )
          }}
          startMonth={js("2020-07-01")}
        />
      ),
      effect: (h) => {
        const dropdown = (kind: keyof typeof values) =>
          Select(h, {
            key: kind,
            props: {
              ...selectDefaults,
              open: false,
              value: values[kind],
              items: [{ value: values[kind], label: values[kind] }]
            },
            onEmit: { Picked: ignore, RequestedOpen: ignore, RequestedClose: ignore, Settled: ignore },
            view: (select) => SelectTrigger(h, select, { class: "min-w-none" }).children(SelectValue(h, select))
          })
        return Calendar(h, {
          props: { value: null, month: utc(today), today: utc(today), locale: "en-US" },
          onEmit: calendarEvents,
          view: (calendar) =>
            CalendarRoot(h, calendar, {
              classNames: { ...classNames, nav: "hidden", dropdowns: "gap-2" },
              caption: () => [dropdown("month"), dropdown("year")]
            })
        })
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a day with its price (p-calendar-24)", async () => {
    const classNames = { day_button: "size-12", months: "sm:flex-col md:flex-row gap-8", weekday: "w-12" }
    const priceOf = (day: number): number | undefined => day < 10 ? undefined : 80 + day * 2
    const priceClass = (price: number) =>
      `font-normal text-xs ${
        price < 100
          ? "in-data-selected:text-primary-foreground text-success-foreground"
          : "in-data-selected:text-primary-foreground/70 text-muted-foreground"
      }`
    const sold = Array.from({ length: 9 }, (_, index) => `2026-07-0${index + 1}`)
    const result = await parity({
      reference: (
        <Reference
          classNames={{ ...classNames, today: "*:after:hidden" }}
          components={{
            DayButton: ({ day, ...props }: ComponentProps<typeof CossDayButton>) => {
              const price = priceOf(day.date.getDate())
              return (
                <CossDayButton {...props} day={day}>
                  <span className="flex flex-col">
                    {props.children}
                    {price !== undefined && <span className={priceClass(price)}>{`$${price}`}</span>}
                  </span>
                </CossDayButton>
              )
            }
          }}
          disabled={sold.map(js)}
          selected={js(today)}
          showOutsideDays={false}
        />
      ),
      effect: (h) =>
        Calendar(h, {
          props: {
            value: utc(today),
            month: utc(today),
            today: utc(today),
            locale: "en-US",
            unavailable: sold.map(utc)
          },
          onEmit: calendarEvents,
          view: (calendar) =>
            CalendarRoot(h, calendar, {
              classNames: { ...classNames, day_button: "size-12 data-today:after:hidden" },
              showOutsideDays: false,
              day: (date) => {
                const price = priceOf(DateTime.getPartUtc(date, "day"))
                return [
                  h.span.class("flex flex-col").children(
                    calendar.dayNumber(date),
                    price !== undefined && h.span.class(priceClass(price)).children(`$${price}`)
                  )
                ]
              }
            })
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})

const CalendarIcon = (h: Html.H<never>) =>
  Icon(h, "calendar", [
    ["path", { d: "M8 2v4" }],
    ["path", { d: "M16 2v4" }],
    ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2" }],
    ["path", { d: "M3 10h18" }]
  ])

const popoverEvents = { RequestedOpen: ignore, RequestedClose: ignore, Settled: ignore }

// The kit's positioner, which draws nothing itself, holds the gap to the trigger as padding and writes its place as
// `inset`.
describe("date picker", () => {
  // The trigger sits at the top of a tall box, so the popup fits below it.
  const frame = "flex h-[40rem] w-64 items-start"

  /** A popover with a calendar in it, opened from a button that shows `label`. */
  const picker = (
    label: string,
    reference: ReactNode,
    effect: (h: Html.H<never>) => ReturnType<typeof calendar>
  ) =>
    parity({
      reference: (
        <div className={frame}>
          <CossPopover open>
            <CossPopoverTrigger render={<CossButton className="w-full justify-start" variant="outline" />}>
              <CossCalendarIcon aria-hidden="true" />
              {label}
            </CossPopoverTrigger>
            <CossPopoverPopup align="start">{reference}</CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, sideOffset: 4, align: "start" },
          onEmit: popoverEvents,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), class: "w-full justify-start", variant: "outline" })
                .children(CalendarIcon(h), label),
              PopoverPopup(h, popover)?.children(effect(h))
            )
        })
    })

  for (const theme of themes) {
    it(`one date (p-date-picker-1), ${theme}`, async () => {
      inTheme(theme)
      const result = await picker("Pick a date", <Reference />, (h) => calendar(h, {}))
      expect(result.pixels).toEqual([])
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > popover-positioner: bottom, inset-block-end "442px" is "-358px"",
          "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
          "div[2] > popover-positioner: inset-block-start, top "36px" is "32px"",
          "div[2] > popover-positioner: inset-inline-end, right "1005px" is "-275px"",
          "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
          "div[2] > popover-positioner: perspective-origin, transform-origin "135px 161px" is "135px 163px"",
          "div[2] > popover-positioner: box 5,36 270×322 is 5,32 270×326",
        ]
      `)
    })
  }

  // The days that both months show are the kit's to disable, as above.
  it("a range over two months (p-date-picker-9)", async () => {
    const shown = { value: [today, "2026-08-04"], props: { months: 2 } } as const
    const result = await picker(
      "Jul 15, 2026 - Aug 04, 2026",
      <Reference {...referenceProps(shown)} numberOfMonths={2} />,
      (h) => calendar(h, shown)
    )
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "442px" is "-358px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "36px" is "32px"",
        "div[2] > popover-positioner: inset-inline-end, right "745px" is "-535px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "265px 161px" is "265px 163px"",
        "div[2] > popover-positioner: box 5,36 530×322 is 5,32 530×326",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[1] > table > tbody > tr[5] > td[7] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[1] > table > tbody > tr[6] > td[1] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[1] > table > tbody > tr[6] > td[2] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[1] > table > tbody > tr[6] > td[3] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[1] > table > tbody > tr[6] > td[4] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[1] > table > tbody > tr[6] > td[5] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[1] > table > tbody > tr[6] > td[6] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[1] > table > tbody > tr[6] > td[7] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[2] > table > tbody > tr[1] > td[1] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[2] > table > tbody > tr[1] > td[2] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[2] > table > tbody > tr[1] > td[3] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[2] > table > tbody > tr[1] > td[4] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[2] > table > tbody > tr[1] > td[5] > button: pointer-events "auto" is "none"",
        "div[2] > popover-positioner > popover-popup > popover-viewport > div > calendar > div > div[2] > table > tbody > tr[1] > td[6] > button: pointer-events "auto" is "none"",
      ]
    `)
  })

  it("with presets next to the calendar (p-date-picker-4)", async () => {
    const presets = ["Today", "Tomorrow", "In 3 days", "In a week"]
    const result = await parity({
      reference: (
        <div className="flex max-sm:flex-col">
          <div className="relative py-1 ps-1 max-sm:order-1 max-sm:border-t">
            <div className="flex h-full flex-col sm:border-e sm:pe-3">
              {presets.map((preset) => (
                <CossButton className="w-full justify-start" key={preset} size="sm" variant="ghost">{preset}</CossButton>
              ))}
            </div>
          </div>
          <Reference className="max-sm:pb-3 sm:ps-2" month={js(today)} selected={js(today)} />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex max-sm:flex-col").children(
          h.div.class("relative py-1 ps-1 max-sm:order-1 max-sm:border-t").children(
            h.div.class("flex h-full flex-col sm:border-e sm:pe-3").children(
              presets.map((preset) =>
                Button(h, { class: "w-full justify-start", size: "sm", variant: "ghost" }).children(preset)
              )
            )
          ),
          calendar(h, { value: today, options: { class: "max-sm:pb-3 sm:ps-2" } })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("from a button in a date input (p-date-picker-5)", async () => {
    const inputClass =
      "*:[input]:[&::-webkit-calendar-picker-indicator]:hidden *:[input]:[&::-webkit-calendar-picker-indicator]:appearance-none"
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover open>
            <CossInputGroup>
              <CossInputGroupInput aria-label="Select date" className={inputClass} readOnly type="date" value={today} />
              <CossInputGroupAddon>
                <CossPopoverTrigger
                  aria-label="Select date"
                  render={<CossButton aria-label="Select date" size="icon-xs" variant="ghost" />}
                >
                  <CossCalendarIcon aria-hidden="true" />
                </CossPopoverTrigger>
              </CossInputGroupAddon>
            </CossInputGroup>
            <CossPopoverPopup align="start" alignOffset={-4} sideOffset={8}>
              <Reference selected={js(today)} />
            </CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, align: "start", alignOffset: -4, sideOffset: 8 },
          onEmit: popoverEvents,
          view: (popover) =>
            h.div.class(frame).children(
              InputGroup(h).children(
                InputGroupInput(h, { class: inputClass, element: h.input.attrs({ readonly: "", type: "date" }) })
                  .attr("aria-label", "Select date").value(today),
                InputGroupAddon(h).children(
                  Button(h, { element: PopoverTrigger(h, popover), size: "icon-xs", variant: "ghost" })
                    .attr("aria-label", "Select date").children(CalendarIcon(h))
                )
              ),
              PopoverPopup(h, popover)?.children(calendar(h, { value: today }))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "442px" is "-358px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "36px" is "28px"",
        "div[2] > popover-positioner: inset-inline-end, right "1005px" is "-275px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "8px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "135px 161px" is "135px 165px"",
        "div[2] > popover-positioner: box 5,36 270×322 is 5,28 270×330",
      ]
    `)
  })

  it("from a button that looks like a select (p-date-picker-8)", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossPopover open>
            <CossPopoverTrigger render={<CossSelectButton data-placeholder="" />}>Pick a date</CossPopoverTrigger>
            <CossPopoverPopup align="start"><Reference /></CossPopoverPopup>
          </CossPopover>
        </div>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, sideOffset: 4, align: "start" },
          onEmit: popoverEvents,
          view: (popover) =>
            h.div.class(frame).children(
              SelectButton(h, { element: PopoverTrigger(h, popover, { element: h.button.attr("data-placeholder", "") }) })
                .children("Pick a date"),
              PopoverPopup(h, popover)?.children(calendar(h, {}))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner: bottom, inset-block-end "442px" is "-358px"",
        "div[2] > popover-positioner: box-sizing "border-box" is "content-box"",
        "div[2] > popover-positioner: inset-block-start, top "36px" is "32px"",
        "div[2] > popover-positioner: inset-inline-end, right "1005px" is "-275px"",
        "div[2] > popover-positioner: padding-block-start, padding-top "0px" is "4px"",
        "div[2] > popover-positioner: perspective-origin, transform-origin "135px 161px" is "135px 163px"",
        "div[2] > popover-positioner: box 5,36 270×322 is 5,32 270×326",
      ]
    `)
  })
})
