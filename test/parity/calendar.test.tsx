import { Badge as CossBadge } from "@coss/ui/components/badge"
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
import { DayButton as CossDayButton } from "@daypicker/react"
import { DateTime, Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlServer } from "effect/ui/html"
import { Popover, Select } from "effect/ui/kit"
import { CalendarIcon as CossCalendarIcon } from "lucide-react"
import { type ComponentProps, type ReactNode, useState } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import * as calendarLocales from "#lib/calendar-locales"
import { Icon } from "#lib/icons"
import { Badge } from "#ui/badge"
import { Button } from "#ui/button"
import { Calendar, type CalendarOptions } from "#ui/calendar"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { PopoverPopup, PopoverTrigger } from "#ui/popover"
import { SelectButton, selectDefaults, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
// By path, so the dev server serves it as it is: it is only imported here, and prebundling it on first use would
// reload the page under the tests that run.
import * as cossLocales from "../../node_modules/@daypicker/react/dist/esm/locale.js"
import { mount } from "../support/mount.ts"
import { parity } from "../support/parity.tsx"

// The same day on both sides: local midnight for the reference, midnight UTC for the port.
const js = (day: string): Date => new Date(`${day}T00:00:00`)
const utc = (day: string): DateTime.Utc => DateTime.makeUnsafe(`${day}T00:00:00Z`)

const today = "2026-07-15"
const ignore = () => undefined

type ReferenceProps = Record<string, unknown>
// Every calendar here has a fixed `today`, and a handler, so both sides are controlled.
const Reference = (props: ReferenceProps) => (
  <CossCalendar {...({ today: js(today), onSelect: ignore, ...props } as ComponentProps<typeof CossCalendar>)} />
)
type Options = CalendarOptions<never> extends infer O ? O extends unknown ? Omit<O, "today"> : never : never
const calendar = (h: Html.H<never>, options: Options) =>
  Calendar(h, { today: utc(today), ...options } as CalendarOptions<never>)

const compare = (reference: ReferenceProps, options: Options, interact?: (body: HTMLElement) => Promise<void>) =>
  parity({ reference: <Reference {...reference} />, effect: (h) => calendar(h, options), interact })

const dayOf = (body: HTMLElement, day: string): HTMLElement =>
  body.querySelector<HTMLElement>(`[data-day="${day}"]:not([data-outside]) > button`)!

afterEach(async () => {
  await page.viewport(1280, 800)
})

describe("calendar: selection", () => {
  it("with nothing selected (docs usage)", async () => {
    const result = await compare({}, {})
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("single, today selected (p-calendar-1)", async () => {
    const result = await compare({ mode: "single", selected: js(today) }, { mode: "single", selected: utc(today) })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("single, an outside day selected", async () => {
    const result = await compare({ selected: js("2026-08-05"), month: js("2026-07-01") }, {
      selected: utc("2026-08-05"),
      month: utc("2026-07-01")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("range over outside days and today (p-calendar-3)", async () => {
    const result = await compare({ mode: "range", selected: { from: js("2026-07-10"), to: js("2026-08-04") } }, {
      mode: "range",
      selected: { from: utc("2026-07-10"), to: utc("2026-08-04") }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("range of one day", async () => {
    const result = await compare({ mode: "range", selected: { from: js("2026-07-10"), to: js("2026-07-10") } }, {
      mode: "range",
      selected: { from: utc("2026-07-10"), to: utc("2026-07-10") }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("range with only its first day", async () => {
    const result = await compare({ mode: "range", selected: { from: js("2026-07-10"), to: undefined } }, {
      mode: "range",
      selected: { from: utc("2026-07-10") }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("range that starts before the shown month", async () => {
    const result = await compare({ mode: "range", selected: { from: js("2026-06-20"), to: js("2026-07-04") } }, {
      mode: "range",
      selected: { from: utc("2026-06-20"), to: utc("2026-07-04") }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("multiple (p-calendar-8), required", async () => {
    const days = ["2026-06-28", "2026-07-17", "2026-07-21", "2026-07-23"]
    const result = await compare({ mode: "multiple", selected: days.map(js), required: true }, {
      mode: "multiple",
      selected: days.map(utc),
      required: true
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})

describe("calendar: days", () => {
  it("disabled days of every kind of matcher (p-calendar-7)", async () => {
    const result = await compare({
      mode: "range",
      excludeDisabled: true,
      selected: { from: js("2026-07-16"), to: js("2026-07-20") },
      disabled: [
        { before: js(today) },
        js(today),
        { dayOfWeek: [0, 6] },
        { from: js("2026-07-28"), to: js("2026-07-30") },
        [js("2026-07-22")],
        { after: js("2026-08-05") },
        (date: Date) => date.getDate() === 24
      ]
    }, {
      mode: "range",
      excludeDisabled: true,
      selected: { from: utc("2026-07-16"), to: utc("2026-07-20") },
      disabled: [
        { before: utc(today) },
        utc(today),
        { dayOfWeek: [0, 6] },
        { from: utc("2026-07-28"), to: utc("2026-07-30") },
        [utc("2026-07-22")],
        { after: utc("2026-08-05") },
        (date) => DateTime.getPartUtc(date, "day") === 24
      ]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("days between two dates disabled, and the days around two dates", async () => {
    for (const [before, after] of [["2026-07-20", "2026-07-10"], ["2026-07-10", "2026-07-20"]] as const) {
      const result = await compare({ disabled: { before: js(before), after: js(after) } }, {
        disabled: { before: utc(before), after: utc(after) }
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })

  it("every day disabled", async () => {
    const result = await compare({ disabled: true }, { disabled: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("the selected day disabled", async () => {
    const result = await compare({ selected: js("2026-07-21"), disabled: js("2026-07-21") }, {
      selected: utc("2026-07-21"),
      disabled: utc("2026-07-21")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("hidden days, and your own modifiers", async () => {
    const result = await compare({
      hidden: { dayOfWeek: 0 },
      modifiers: { booked: [js("2026-07-07"), js("2026-07-08")], quiet: js("2026-07-09") },
      modifiersClassNames: { booked: "opacity-50", today: "font-bold" }
    }, {
      hidden: { dayOfWeek: 0 },
      modifiers: { booked: [utc("2026-07-07"), utc("2026-07-08")], quiet: utc("2026-07-09") },
      modifiersClassNames: { booked: "opacity-50", today: "font-bold" }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("without outside days, and without the fixed six weeks", async () => {
    const result = await compare({ showOutsideDays: false, fixedWeeks: false }, {
      showOutsideDays: false,
      fixedWeeks: false
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a month of four weeks, drawn as six", async () => {
    const result = await compare({ defaultMonth: js("2026-02-10") }, { defaultMonth: utc("2026-02-10") })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a hovered day, a hovered selected day and a hovered navigation button", async () => {
    for (const target of ["[data-day='2026-07-22'] button", "[data-day='2026-07-21'] button", "nav button"]) {
      const result = await compare({ selected: js("2026-07-21") }, { selected: utc("2026-07-21") }, async (body) => {
        await userEvent.hover(body.querySelector(target)!)
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })

  it("a day with keyboard focus", async () => {
    const result = await compare({ selected: js("2026-07-21") }, { selected: utc("2026-07-21") }, async (body) => {
      body.querySelector<HTMLElement>("nav button:last-child")!.focus()
      await userEvent.keyboard("{Tab}")
    })
    expect(result.referenceHtml).toContain("data-focused")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("the day the arrow keys moved to", async () => {
    for (const keys of ["{ArrowRight}", "{ArrowLeft}", "{ArrowUp}", "{ArrowDown}", "{End}", "{Home}"]) {
      const result = await compare({ selected: js("2026-07-21") }, { selected: utc("2026-07-21") }, async (body) => {
        dayOf(body, "2026-07-21").focus()
        await userEvent.keyboard(keys)
      })
      expect(result.referenceHtml).toContain("data-focused")
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })

  it("the day the arrow and page keys moved to in another month", async () => {
    for (const keys of ["{ArrowDown}{ArrowDown}", "{PageDown}", "{PageUp}"]) {
      const result = await compare({ selected: js("2026-07-21") }, { selected: utc("2026-07-21") }, async (body) => {
        dayOf(body, "2026-07-21").focus()
        await userEvent.keyboard(keys)
      })
      expect(result.referenceHtml).toContain("data-focused")
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })

  const keyboardCases: ReadonlyArray<{
    readonly name: string
    readonly reference: ReferenceProps
    readonly effect: Options
    /** The day that has focus, the keys, and the day they move it to. */
    readonly moves: ReadonlyArray<readonly [string, string, string]>
  }> = [
    {
      name: "over disabled days",
      reference: { disabled: [{ dayOfWeek: [0, 6] }, js("2026-07-22"), js("2026-08-14")] },
      effect: { disabled: [{ dayOfWeek: [0, 6] }, utc("2026-07-22"), utc("2026-08-14")] },
      moves: [
        ["2026-07-21", "{ArrowRight}", "2026-07-23"],
        ["2026-07-23", "{ArrowLeft}", "2026-07-21"],
        ["2026-07-17", "{ArrowRight}", "2026-07-20"],
        ["2026-07-15", "{ArrowDown}", "2026-07-29"],
        ["2026-07-29", "{ArrowUp}", "2026-07-15"],
        ["2026-07-14", "{PageDown}", "2026-09-14"],
        // The ends of the week can't be pressed, so there is nowhere to go.
        ["2026-07-15", "{Home}", "2026-07-15"],
        ["2026-07-15", "{End}", "2026-07-15"]
      ]
    },
    {
      name: "over hidden days",
      reference: { hidden: { from: js("2026-07-16"), to: js("2026-07-18") } },
      effect: { hidden: { from: utc("2026-07-16"), to: utc("2026-07-18") } },
      moves: [["2026-07-15", "{ArrowRight}", "2026-07-19"], ["2026-07-19", "{ArrowLeft}", "2026-07-15"]]
    },
    {
      name: "by a month and a year with Shift",
      reference: {},
      effect: {},
      moves: [
        ["2026-07-21", "{Shift>}{ArrowRight}{/Shift}", "2026-08-21"],
        ["2026-07-21", "{Shift>}{ArrowLeft}{/Shift}", "2026-06-21"],
        ["2026-07-21", "{Shift>}{ArrowDown}{/Shift}", "2027-07-21"],
        ["2026-07-21", "{Shift>}{ArrowUp}{/Shift}", "2025-07-21"],
        ["2026-07-31", "{Shift>}{ArrowRight}{ArrowRight}{/Shift}", "2026-09-30"],
        ["2026-07-21", "{Shift>}{PageDown}{/Shift}", "2027-07-21"],
        ["2026-07-21", "{Shift>}{PageUp}{/Shift}", "2025-07-21"]
      ]
    },
    {
      name: "right to left",
      reference: { dir: "rtl" },
      effect: { dir: "rtl" },
      moves: [
        ["2026-07-21", "{ArrowRight}", "2026-07-20"],
        ["2026-07-21", "{ArrowLeft}", "2026-07-22"],
        ["2026-07-21", "{Shift>}{ArrowLeft}{/Shift}", "2026-08-21"]
      ]
    },
    {
      name: "out of two months and between them",
      reference: { numberOfMonths: 2 },
      effect: { numberOfMonths: 2 },
      moves: [
        ["2026-07-31", "{ArrowRight}", "2026-08-01"],
        ["2026-08-31", "{ArrowRight}", "2026-09-01"],
        ["2026-07-01", "{ArrowLeft}", "2026-06-30"]
      ]
    },
    {
      name: "up to the first and the last month",
      reference: { startMonth: js("2026-07-01"), endMonth: js("2026-08-01"), disabled: js("2026-08-31") },
      effect: { startMonth: utc("2026-07-01"), endMonth: utc("2026-08-01"), disabled: utc("2026-08-31") },
      moves: [
        ["2026-07-03", "{ArrowUp}", "2026-07-01"],
        ["2026-07-30", "{Shift>}{ArrowDown}{/Shift}", "2026-07-30"],
        ["2026-07-30", "{PageDown}", "2026-08-30"]
      ]
    },
    {
      name: "with navigation disabled",
      reference: { disableNavigation: true },
      effect: { disableNavigation: true },
      moves: [["2026-07-31", "{ArrowRight}", "2026-07-31"], ["2026-07-21", "{ArrowRight}", "2026-07-22"]]
    }
  ]
  for (const { effect, moves, name, reference } of keyboardCases) {
    it(`keys move focus ${name}`, async () => {
      for (const [from, keys, to] of moves) {
        const result = await compare(reference, effect, async (body) => {
          dayOf(body, from).focus()
          await userEvent.keyboard(keys)
        })
        for (const html of [result.referenceHtml, result.effectHtml]) {
          const focused = new DOMParser().parseFromString(html, "text/html").querySelectorAll("td[data-focused]")
          expect(Array.from(focused, (cell) => cell.getAttribute("data-day")), `${from} ${keys}`).toEqual([to])
        }
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toEqual([])
      }
    })
  }

  it("keys to a month the caller doesn't go to", async () => {
    for (const keys of ["{PageDown}", "{PageDown}{PageDown}", "{PageDown}{PageDown}{PageDown}"]) {
      const result = await compare({ month: js(today) }, { month: utc(today) }, async (body) => {
        dayOf(body, "2026-07-30").focus()
        await userEvent.keyboard(keys)
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })

  // `parity` sends all the keys inside one `act`, which holds the reference's effects back until the last of them, so a
  // key after a move the reference has to correct goes to the wrong day there. Here each step waits for the one before,
  // and both sides keep a selection.
  describe("one step at a time: the focus, the tab stop, the months and every day after each", () => {
    type Setup = (day: (day: string) => Date | DateTime.Utc) => Record<string, unknown>
    /** What to do, and which day a `"click"` goes to, from 0 to 1 of those that can be pressed. */
    type Step = readonly [action: string, place: number]

    const look = () => {
      const dayAt = (element: Element | null) => {
        const cell = element?.closest("td")
        return cell == null
          ? element?.getAttribute("aria-label") ?? element?.tagName
          : `${cell.getAttribute("data-day")} in ${cell.closest("table")!.getAttribute("aria-label")}`
      }
      return {
        focus: dayAt(document.activeElement),
        marked: Array.from(document.querySelectorAll("td[data-focused]"), dayAt),
        stop: Array.from(document.querySelectorAll("td button[tabindex='0']"), dayAt),
        months: Array.from(document.querySelectorAll("table"), (table) => table.getAttribute("aria-label")),
        days: Array.from(document.querySelectorAll("td"), (cell) => {
          const button = cell.querySelector("button")
          return [cell.getAttribute("data-day"), cell.className, button?.disabled, button?.getAttribute("aria-label")].join(" ")
        })
      }
    }

    const take = async ([action, place]: Step) => {
      const clickable = action === "click"
        ? Array.from(document.querySelectorAll<HTMLElement>("td button:enabled"))
        : [document.querySelector<HTMLElement>(`[aria-label='Go to the ${action} Month']`)]
      const target = clickable[Math.floor(place * clickable.length)]
      if (action !== "click" && target == null) return userEvent.keyboard(action)
      // The browser driver waits for a button that says it is disabled, a person clicks it all the same.
      if (target?.getAttribute("aria-disabled") === "true") {
        target.focus()
        return target.click()
      }
      if (target != null) await userEvent.click(target)
    }

    /** The reference's effects run a moment after the event: waits until nothing changes from one frame to the next. */
    const rested = async () => {
      let before = ""
      for (;;) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        await new Promise((resolve) => setTimeout(resolve, 0))
        const seen = look()
        const now = JSON.stringify(seen)
        if (now === before) return seen
        before = now
      }
    }

    const walk = async (setup: Setup, start: string | undefined, steps: ReadonlyArray<Step>) => {
      const enter = () =>
        (start === undefined ? document.querySelector<HTMLElement>("td button[tabindex='0']")! : dayOf(document.body, start))
          .focus()
      const Uncontrolled = () => {
        const [selected, setSelected] = useState<unknown>(undefined)
        return <Reference {...setup(js)} onSelect={setSelected} selected={selected} />
      }
      const expected: Array<ReturnType<typeof look>> = []
      const environment = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
      document.body.innerHTML = "<div id=reference></div>"
      environment.IS_REACT_ACT_ENVIRONMENT = false
      const root = createRoot(document.getElementById("reference")!)
      try {
        flushSync(() => root.render(<Uncontrolled />))
        enter()
        expected.push(await rested())
        for (const step of steps) {
          await take(step)
          expected.push(await rested())
        }
        flushSync(() => root.unmount())
      } finally {
        environment.IS_REACT_ACT_ENVIRONMENT = true
      }
      expect(expected[0]!.focus).toContain(" in ")

      const Picked = UiSchema.TaggedEnum({ PickedDays: { selected: Schema.Unknown } })
      const Host = Html.component({
        name: "Host",
        model: Schema.Struct({ selected: Schema.Unknown }),
        message: Picked
      }).make({
        init: () => ({ selected: undefined }),
        update: { PickedDays: ($, { selected }) => $.evolve({ selected }) },
        view: (h, model) =>
          Calendar(h, {
            today: utc(today),
            ...setup(utc),
            selected: model.selected,
            onSelect: (selected: unknown) => Picked.PickedDays({ selected })
          } as CalendarOptions<typeof Picked.Type>)
      })
      const mounted = await mount(Host)
      const agrees = (index: number) =>
        vi.waitFor(
          () => expect(look(), `after ${steps.slice(0, index).map(([action]) => action).join("")}`).toEqual(expected[index]),
          { timeout: 5000 }
        )
      enter()
      await agrees(0)
      for (const [index, step] of steps.entries()) {
        await take(step)
        await agrees(index + 1)
      }
      await mounted.unmount()
    }

    const press = (...keys: ReadonlyArray<string>): ReadonlyArray<Step> => keys.map((key) => [key, 0])

    it("a month the caller doesn't go to", async () => {
      const setup: Setup = (day) => ({ month: day(today) })
      await walk(setup, "2026-07-30", press("{PageDown}", "{ArrowRight}", "{PageDown}", "{ArrowDown}"))
      await walk(setup, "2026-07-30", press("{ArrowDown}", "{ArrowUp}", "{PageUp}", "{Home}"))
    })

    it("over disabled days at a month's end", async () => {
      await walk(
        (day) => ({ disabled: [day("2026-07-31"), day("2026-08-01")] }),
        "2026-07-30",
        press("{ArrowRight}", "{ArrowLeft}", "{PageDown}", "{End}", "{ArrowUp}")
      )
    })

    it("a leap day, by months and by years", async () => {
      await walk(
        (day) => ({ today: day("2028-02-29"), fixedWeeks: false }),
        "2028-02-29",
        press(
          "{Shift>}{PageDown}{/Shift}",
          "{Shift>}{PageUp}{/Shift}",
          "{ArrowRight}",
          "{ArrowRight}",
          "{PageUp}",
          "{PageUp}",
          "{PageDown}",
          "{Shift>}{ArrowUp}{/Shift}"
        )
      )
    })

    const actions = [
      ...["{ArrowLeft}", "{ArrowRight}", "{ArrowUp}", "{ArrowDown}", "{Home}", "{End}", "{PageUp}", "{PageDown}"],
      ...["{ArrowLeft}", "{ArrowRight}", "{ArrowUp}", "{ArrowDown}"].map((key) => `{Shift>}${key}{/Shift}`),
      ...["{Enter}", "{Enter}", " ", "click", "click", "Next", "Previous", "{Tab}", "{Shift>}{Tab}{/Shift}"]
    ]

    /** Steps drawn by lot, the same for the same seed. */
    const drawn = (seed: number, count: number): ReadonlyArray<Step> => {
      let state = seed
      const next = () => {
        state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff
        return state / 0x80000000
      }
      return Array.from({ length: count }, () => [actions[Math.floor(next() * actions.length)]!, next()])
    }

    const setups: Readonly<Record<string, Setup>> = {
      "a range over two months": () => ({ mode: "range", numberOfMonths: 2 }),
      "weeks from Monday": () => ({ weekStartsOn: 1 }),
      "a range of 2 to 9 nights without weekends, weeks from Saturday": (day) => ({
        mode: "range",
        min: 2,
        max: 9,
        excludeDisabled: true,
        disabled: [{ dayOfWeek: [0, 6] }, day("2026-07-22")],
        weekStartsOn: 6
      }),
      "one to four days, between two months, two at a time": (day) => ({
        mode: "multiple",
        min: 1,
        max: 4,
        startMonth: day("2026-05-15"),
        endMonth: day("2026-10-03"),
        numberOfMonths: 2,
        pagedNavigation: true
      }),
      "a range that starts over, right to left, with hidden days": (day) => ({
        mode: "range",
        resetOnSelect: true,
        showOutsideDays: false,
        fixedWeeks: false,
        hidden: { from: day("2026-07-28"), to: day("2026-08-02") },
        dir: "rtl"
      }),
      "a required day from today on, three months in reverse, by ISO weeks": (day) => ({
        required: true,
        disabled: { before: day(today) },
        numberOfMonths: 3,
        reverseMonths: true,
        ISOWeek: true
      }),
      "a range from June to a day in August": (day) => ({
        mode: "range",
        disabled: { before: day("2026-06-10"), after: day("2026-08-20") },
        startMonth: day("2026-06-01")
      }),
      "a range with navigation disabled": (day) => ({
        mode: "range",
        required: true,
        disableNavigation: true,
        numberOfMonths: 2,
        disabled: [day("2026-07-20"), day("2026-08-01")]
      }),
      "a range in months the caller doesn't change": (day) => ({
        mode: "range",
        min: 1,
        month: day("2026-07-01"),
        numberOfMonths: 2
      })
    }
    for (const [index, [name, setup]] of Object.entries(setups).entries()) {
      it(name, () => walk(setup, undefined, drawn(index + 1, 18)), 60_000)
    }
  })

  it("a pressed day, a pressed day of the next month, and focus gone from the calendar again", async () => {
    for (const selector of ["[data-day='2026-07-22'] button", "[data-day='2026-08-05'] button"]) {
      const result = await compare({ selected: js("2026-07-21") }, { selected: utc("2026-07-21") }, async (body) => {
        await userEvent.click(body.querySelector(selector)!)
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
    const left = await compare({ selected: js("2026-07-21") }, { selected: utc("2026-07-21") }, async (body) => {
      dayOf(body, "2026-07-21").focus()
      await userEvent.keyboard("{ArrowRight}{Shift>}{Tab}{/Shift}")
    })
    expect(left.referenceHtml).not.toContain("data-focused")
    expect(left.design).toEqual([])
    expect(left.rendered).toEqual([])
    expect(left.deviations).toEqual([])
  })

  it("with autoFocus", async () => {
    const result = await compare({ selected: js("2026-07-21"), autoFocus: true }, {
      selected: utc("2026-07-21"),
      autoFocus: true
    })
    expect(result.referenceHtml).toContain("data-focused")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})

describe("calendar: look", () => {
  it("another cell size (p-calendar-2) and attributes of its own", async () => {
    const className = "[--cell-size:--spacing(11)] sm:[--cell-size:--spacing(10)]"
    const result = await compare(
      { className, selected: js(today), id: "due", "aria-label": "Due date", "data-testid": "due" },
      { class: className, selected: utc(today), attrs: { id: "due", "aria-label": "Due date", "data-testid": "due" } }
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("on a small screen, with one month and with two", async () => {
    await page.viewport(400, 900)
    for (const numberOfMonths of [1, 2]) {
      const result = await compare({ selected: js(today), numberOfMonths }, { selected: utc(today), numberOfMonths })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })

  it("round days (p-calendar-9)", async () => {
    const classNames = { day_button: "rounded-full" }
    const result = await compare({ classNames, selected: js(today) }, { classNames, selected: utc(today) })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a round range (p-calendar-10)", async () => {
    const classNames = {
      day:
        "relative before:absolute before:inset-y-px before:inset-x-0 [&.range-start:not(.range-end):before]:bg-linear-to-end before:from-transparent before:from-50% before:to-accent before:to-50% [&.range-end:not(.range-start):before]:bg-linear-to-start",
      day_button:
        "rounded-full group-[.range-start:not(.range-end)]:rounded-e-full group-[.range-end:not(.range-start)]:rounded-s-full"
    }
    const result = await compare(
      { classNames, mode: "range", selected: { from: js(today), to: js("2026-07-18") } },
      { classNames, mode: "range", selected: { from: utc(today), to: utc("2026-07-18") } }
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("the navigation on the right (p-calendar-11)", async () => {
    const classNames = {
      month_caption: "ms-0 me-[calc(var(--cell-size)*2)] justify-start",
      nav: "justify-end"
    }
    const result = await compare({ classNames, selected: js(today) }, { classNames, selected: utc(today) })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("classes on every other part and state", async () => {
    const classNames = {
      root: "p-1",
      months: "gap-6",
      month: "p-1",
      month_grid: "border-separate",
      weekdays: "h-8",
      weekday: "text-sm",
      weeks: "align-top",
      week: "h-10",
      week_number_header: "w-4",
      week_number: "text-sm",
      button_previous: "rounded-full",
      button_next: "rounded-full",
      chevron: "size-3",
      caption_label: "text-lg",
      footer: "text-xs",
      outside: "opacity-80",
      today: "font-bold",
      disabled: "bg-muted",
      hidden: "opacity-0",
      selected: "font-bold",
      range_start: "ps-1",
      range_middle: "font-medium",
      range_end: "pe-1"
    }
    const result = await compare({
      classNames,
      mode: "range",
      selected: { from: js("2026-07-07"), to: js("2026-07-10") },
      disabled: js("2026-07-21"),
      hidden: js("2026-07-22"),
      showWeekNumber: true,
      footer: "Four days"
    }, {
      classNames,
      mode: "range",
      selected: { from: utc("2026-07-07"), to: utc("2026-07-10") },
      disabled: utc("2026-07-21"),
      hidden: utc("2026-07-22"),
      showWeekNumber: true,
      footer: "Four days"
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("right to left", async () => {
    const result = await compare(
      { dir: "rtl", mode: "range", selected: { from: js("2026-07-07"), to: js("2026-07-10") } },
      { dir: "rtl", mode: "range", selected: { from: utc("2026-07-07"), to: utc("2026-07-10") } }
    )
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("in the dark theme", async () => {
    const result = await parity({
      reference: (
        <div className="dark bg-background">
          <Reference
            disabled={{ before: js("2026-07-05") }}
            mode="range"
            selected={{ from: js("2026-07-10"), to: js("2026-08-04") }}
          />
        </div>
      ),
      effect: (h) =>
        h.div.class("dark bg-background").children(calendar(h, {
          disabled: { before: utc("2026-07-05") },
          mode: "range",
          selected: { from: utc("2026-07-10"), to: utc("2026-08-04") }
        }))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})

describe("calendar: months and navigation", () => {
  it("two months without outside days (p-calendar-22)", async () => {
    const classNames = {
      month:
        "relative first-of-type:before:hidden before:absolute max-sm:before:inset-x-2 max-sm:before:h-px max-sm:before:-top-2 sm:before:inset-y-2 sm:before:w-px before:bg-border sm:before:-left-4",
      months: "gap-8"
    }
    const shared = { classNames, mode: "range", numberOfMonths: 2, pagedNavigation: true, showOutsideDays: false } as const
    const result = await compare({ ...shared, selected: { from: js(today), to: js("2026-08-09") } }, {
      ...shared,
      selected: { from: utc(today), to: utc("2026-08-09") }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("three months (p-calendar-23)", async () => {
    const classNames = {
      month:
        "relative first-of-type:before:hidden before:absolute max-md:before:inset-x-2 max-md:before:h-px max-md:before:-top-4 md:before:inset-y-2 md:before:w-px before:bg-border md:before:-left-4",
      months: "sm:flex-col md:flex-row gap-8"
    }
    const shared = { classNames, mode: "range", numberOfMonths: 3, pagedNavigation: true, showOutsideDays: false } as const
    const result = await compare({ ...shared, selected: { from: js(today), to: js("2026-09-01") } }, {
      ...shared,
      selected: { from: utc(today), to: utc("2026-09-01") }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("two months, each with the other's days, and in reverse", async () => {
    for (const reverseMonths of [false, true]) {
      const result = await compare({
        mode: "range",
        numberOfMonths: 2,
        reverseMonths,
        selected: { from: js("2026-07-28"), to: js("2026-08-03") }
      }, {
        mode: "range",
        numberOfMonths: 2,
        reverseMonths,
        selected: { from: utc("2026-07-28"), to: utc("2026-08-03") }
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })

  it("at the first month and at the last month that can be reached", async () => {
    const both = await compare({ startMonth: js("2026-07-01"), endMonth: js("2026-07-01") }, {
      startMonth: utc("2026-07-01"),
      endMonth: utc("2026-07-01")
    })
    expect(both.design).toEqual([])
    expect(both.rendered).toEqual([])
    expect(both.deviations).toMatchInlineSnapshot(`[]`)

    // Two months wanted, one before `endMonth` left: the calendar starts a month earlier.
    const last = await compare({ endMonth: js("2026-07-01"), numberOfMonths: 2 }, {
      endMonth: utc("2026-07-01"),
      numberOfMonths: 2
    })
    expect(last.design).toEqual([])
    expect(last.rendered).toEqual([])
    expect(last.deviations).toEqual([])
  })

  it("a month out of reach shows the nearest one", async () => {
    const result = await compare({ month: js("2025-01-01"), startMonth: js("2026-03-01") }, {
      month: utc("2025-01-01"),
      startMonth: utc("2026-03-01")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("after a press on next and on previous", async () => {
    for (const label of ["Go to the Next Month", "Go to the Previous Month"]) {
      for (const pagedNavigation of [false, true]) {
        const result = await compare(
          { numberOfMonths: 2, pagedNavigation, selected: js("2026-09-09") },
          { numberOfMonths: 2, pagedNavigation, selected: utc("2026-09-09") },
          async (body) => {
            await userEvent.click(body.querySelector(`[aria-label='${label}']`)!)
          }
        )
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toEqual([])
      }
    }
  })

  it("navigation disabled, hidden, around the caption and after it", async () => {
    const cases = [
      { disableNavigation: true },
      { hideNavigation: true },
      { navLayout: "around" },
      { navLayout: "after" },
      { navLayout: "around", numberOfMonths: 2 },
      { navLayout: "after", numberOfMonths: 2 },
      { navLayout: "around", dir: "rtl" },
      { hideWeekdays: true }
    ] as const
    for (const options of cases) {
      const result = await compare(options, options)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })
})

describe("calendar: caption, weeks and texts", () => {
  it("dropdowns (p-calendar-4)", async () => {
    const result = await compare({
      captionLayout: "dropdown",
      startMonth: js("1930-01-01"),
      endMonth: js("2030-12-01"),
      selected: js(today)
    }, {
      captionLayout: "dropdown",
      startMonth: utc("1930-01-01"),
      endMonth: utc("2030-12-01"),
      selected: utc(today)
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("dropdowns of their own range, with months out of reach", async () => {
    const result = await compare({ captionLayout: "dropdown", startMonth: js("2026-03-01"), endMonth: js("2026-09-01") }, {
      captionLayout: "dropdown",
      startMonth: utc("2026-03-01"),
      endMonth: utc("2026-09-01")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)

    const whole = await compare({ captionLayout: "dropdown", reverseYears: true }, {
      captionLayout: "dropdown",
      reverseYears: true
    })
    expect(whole.design).toEqual([])
    expect(whole.rendered).toEqual([])
    expect(whole.deviations).toEqual([])
  })

  it("a dropdown for the month or the year alone, and disabled", async () => {
    for (const captionLayout of ["dropdown-months", "dropdown-years"] as const) {
      for (const disableNavigation of [false, true]) {
        const options = { captionLayout, disableNavigation, numberOfMonths: 2 }
        const result = await compare(options, options)
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toEqual([])
      }
    }
  })

  it("a focused dropdown, and the month and year picked in the dropdowns", async () => {
    const focused = await compare({ captionLayout: "dropdown" }, { captionLayout: "dropdown" }, async (body) => {
      body.querySelector<HTMLElement>("select")!.focus()
    })
    expect(focused.design).toEqual([])
    expect(focused.rendered).toEqual([])
    expect(focused.deviations).toMatchInlineSnapshot(`[]`)

    const picked = await compare(
      { captionLayout: "dropdown", numberOfMonths: 2 },
      { captionLayout: "dropdown", numberOfMonths: 2 },
      async (body) => {
        // In the second month's caption: the calendar goes to the month before.
        await userEvent.selectOptions(body.querySelectorAll("select")[2]!, "2")
        await userEvent.selectOptions(body.querySelectorAll("select")[1]!, "2024")
      }
    )
    expect(picked.referenceHtml).toContain("February 2024")
    expect(picked.design).toEqual([])
    expect(picked.rendered).toEqual([])
    expect(picked.deviations).toEqual([])
  })

  it("dropdowns drawn with Select, in a row of their own (p-calendar-5, p-calendar-14)", async () => {
    const shared = { captionLayout: "dropdown", classNames: { month_caption: "mx-0" }, hideNavigation: true } as const
    const result = await parity({
      reference: (
        <Reference
          {...shared}
          components={{
            Dropdown: (props: { options?: Array<{ label: string; value: number }>; value?: number }) => (
              <CossSelect
                items={props.options?.map((option) => ({ label: option.label, value: String(option.value) }))}
                value={String(props.value)}
              >
                <CossSelectTrigger className="min-w-none">
                  <CossSelectValue />
                </CossSelectTrigger>
                <CossSelectPopup />
              </CossSelect>
            ),
            DropdownNav: (props: { children?: ReactNode }) => (
              <div className="flex w-full items-center gap-2">{props.children}</div>
            )
          }}
          startMonth={js("2020-07-01")}
        />
      ),
      effect: (h) =>
        calendar(h, {
          ...shared,
          components: {
            Dropdown: (dropdown) =>
              Select(h, {
                key: dropdown.kind,
                props: {
                  ...selectDefaults,
                  open: false,
                  value: String(dropdown.value),
                  items: dropdown.options.map((option) => ({ value: String(option.value), label: option.label }))
                },
                onEmit: {
                  Picked: () => undefined,
                  RequestedOpen: () => undefined,
                  RequestedClose: () => undefined,
                  Settled: () => undefined
                },
                view: (select) =>
                  h.div.class("contents").children(
                    SelectTrigger(h, select, { class: "min-w-none" }).children(SelectValue(h, select)),
                    SelectPopup(h, select)
                  )
              }),
            DropdownNav: ({ children }) => h.div.class("flex w-full items-center gap-2").children(children)
          },
          startMonth: utc("2020-07-01")
        }),
      unwrap: { effect: [".contents"] }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by ".contents")",
        "effect only: wrapper <div> (unwrapped by ".contents")",
        "calendar > div > div > div > div > select-trigger[1] > select-value: data-select-value (absent) is """,
        "calendar > div > div > div > div > select-trigger[2] > select-value: data-select-value (absent) is """,
      ]
    `)
  })

  it("week numbers, as text and drawn otherwise (p-calendar-12)", async () => {
    const text = await compare({ showWeekNumber: true, selected: js(today) }, {
      showWeekNumber: true,
      selected: utc(today)
    })
    expect(text.design).toEqual([])
    expect(text.rendered).toEqual([])
    expect(text.deviations).toMatchInlineSnapshot(`[]`)

    const drawn = await parity({
      reference: (
        <Reference
          components={{
            WeekNumber: ({ week, ...props }: { week: { weekNumber: number } }) => (
              <th {...props}>
                <span className="inline-flex size-(--cell-size) items-center justify-center">{week.weekNumber}</span>
              </th>
            )
          }}
          selected={js(today)}
          showWeekNumber
        />
      ),
      effect: (h) =>
        calendar(h, {
          components: {
            WeekNumber: (header, { weekNumber }) =>
              header.children(
                h.span.class("inline-flex size-(--cell-size) items-center justify-center").children(String(weekNumber))
              )
          },
          selected: utc(today),
          showWeekNumber: true
        })
    })
    expect(drawn.design).toEqual([])
    expect(drawn.rendered).toEqual([])
    expect(drawn.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("week numbers around New Year, by the locale and by ISO, and weeks from Monday", async () => {
    for (const month of ["2026-01-01", "2026-12-01", "2027-01-01", "2028-01-01"]) {
      for (
        const options of [
          {},
          { ISOWeek: true },
          { weekStartsOn: 1 },
          { weekStartsOn: 1, firstWeekContainsDate: 4 }
        ] as const
      ) {
        const result = await compare({ ...options, month: js(month), showWeekNumber: true }, {
          ...options,
          month: utc(month),
          showWeekNumber: true
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toEqual([])
      }
    }
  }, 60_000)

  it("a day with its price (p-calendar-24)", async () => {
    const classNames = {
      day_button: "size-12",
      month:
        "relative first-of-type:before:hidden before:absolute max-md:before:inset-x-2 max-md:before:h-px max-md:before:-top-4 md:before:inset-y-2 md:before:w-px before:bg-border md:before:-left-4",
      months: "sm:flex-col md:flex-row gap-8",
      today: "*:after:hidden",
      weekday: "w-12"
    }
    const shared = { classNames, numberOfMonths: 2, pagedNavigation: true, showOutsideDays: false } as const
    const priceOf = (day: number): number | undefined => day < 10 ? undefined : 80 + day * 2
    const priceClass = (price: number) =>
      `font-normal text-xs ${
        price < 100
          ? "in-data-selected:text-primary-foreground text-success-foreground"
          : "in-data-selected:text-primary-foreground/70 text-muted-foreground"
      }`
    const result = await parity({
      reference: (
        <Reference
          {...shared}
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
          disabled={(date: Date) => priceOf(date.getDate()) === undefined}
          selected={js(today)}
        />
      ),
      effect: (h) =>
        calendar(h, {
          ...shared,
          components: {
            DayButton: (button, { children, date }) => {
              const price = priceOf(DateTime.getPartUtc(date, "day"))
              return button.children(
                h.span.class("flex flex-col").children(
                  children,
                  price !== undefined && h.span.class(priceClass(price)).children(`$${price}`)
                )
              )
            }
          },
          disabled: (date) => priceOf(DateTime.getPartUtc(date, "day")) === undefined,
          selected: utc(today)
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("another icon, other texts and other labels", async () => {
    const result = await parity({
      reference: (
        <Reference
          captionLayout="dropdown-months"
          components={{
            Chevron: ({ className, orientation }: { className?: string; orientation?: string }) => (
              <span className={className}>{orientation}</span>
            )
          }}
          footer="Pick a day"
          formatters={{
            formatCaption: (month: Date) => `m${month.getMonth()}`,
            formatDay: (date: Date) => `d${date.getDate()}`,
            formatMonthDropdown: (month: Date) => `month ${month.getMonth()}`,
            formatWeekNumber: (week: number) => `w${week}`,
            formatWeekNumberHeader: () => "wk",
            formatWeekdayName: (date: Date) => `n${date.getDay()}`,
            formatYearDropdown: (year: Date) => `y${year.getFullYear()}`
          }}
          labels={{
            labelDayButton: (date: Date) => `day ${date.getDate()}`,
            labelGrid: () => "grid",
            labelMonthDropdown: () => "months",
            labelNav: () => "nav",
            labelNext: () => "next",
            labelPrevious: () => "previous",
            labelWeekday: (date: Date) => `weekday ${date.getDay()}`,
            labelWeekNumber: (week: number) => `week ${week}`,
            labelWeekNumberHeader: () => "weeks",
            labelYearDropdown: () => "years"
          }}
          showWeekNumber
        />
      ),
      effect: (h) => {
        const part = DateTime.getPartUtc
        return calendar(h, {
          captionLayout: "dropdown-months",
          components: {
            Chevron: (props) => h.span.class(props.class).children(props.orientation)
          },
          footer: "Pick a day",
          formatters: {
            formatCaption: (month) => `m${part(month, "month") - 1}`,
            formatDay: (date) => `d${part(date, "day")}`,
            formatMonthDropdown: (month) => `month ${part(month, "month") - 1}`,
            formatWeekNumber: (week) => `w${week}`,
            formatWeekNumberHeader: () => "wk",
            formatWeekdayName: (date) => `n${part(date, "weekDay")}`,
            formatYearDropdown: (year) => `y${part(year, "year")}`
          },
          labels: {
            labelDayButton: (date) => `day ${part(date, "day")}`,
            labelGrid: () => "grid",
            labelMonthDropdown: () => "months",
            labelNav: () => "nav",
            labelNext: () => "next",
            labelPrevious: () => "previous",
            labelWeekday: (date) => `weekday ${part(date, "weekDay")}`,
            labelWeekNumber: (week) => `week ${week}`,
            labelWeekNumberHeader: () => "weeks",
            labelYearDropdown: () => "years"
          },
          showWeekNumber: true
        })
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})

// --- the date pickers ---------------------------------------------------------

const CalendarIcon = (h: Html.H<never>, options: { readonly class?: string } = {}) =>
  Icon(h, "calendar", [
    ["path", { d: "M8 2v4" }],
    ["path", { d: "M16 2v4" }],
    ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2" }],
    ["path", { d: "M3 10h18" }]
  ], options)

const popoverEvents = { RequestedOpen: ignore, RequestedClose: ignore, Settled: ignore }

// Base UI moves the popup to the end of <body>, the kit shows it in place: compared part by part.
const scope = ["[data-slot=popover-trigger]", "[data-slot=popover-popup]"]

// The trigger sits at the top of a tall box, so the popup fits below it.
const frame = "flex h-[40rem] w-64 items-start"

const expectPicker = async (options: {
  readonly reference: ReactNode
  readonly effect: (h: Html.H<never>) => unknown
}) => {
  const result = await parity({
    reference: <div className={frame}>{options.reference}</div>,
    effect: options.effect,
    scope
  })
  expect(result.design).toEqual([])
  return result
}

describe("calendar: languages", () => {
  const locales = Object.values(cossLocales) as ReadonlyArray<{ readonly code: string }>
  const ported = (code: string) => Object.values(calendarLocales).find(({ tag }) => tag === code)!
  const spoken = { captionLayout: "dropdown", showWeekNumber: true } as const

  for (const code of ["de", "es", "fr", "it", "ja", "zh-CN", "ar", "pt-BR", "en-GB"]) {
    it(`${code}: every text and every name read out`, async () => {
      const locale = locales.find((locale) => locale.code === code)
      const result = await compare(
        { ...spoken, locale, selected: js(today) },
        { ...spoken, locale: ported(code), selected: utc(today) }
      )
      expect(result.referenceHtml).toContain(`lang="${code}"`)
      expect(result.referenceHtml).not.toContain(code === "en-GB" ? "undefined" : "Navigation bar")
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    })
  }

  /** Every text and every name in a document, in order. */
  const wordsOf = (container: ParentNode): ReadonlyArray<string> =>
    Array.from(container.querySelectorAll("*")).flatMap((element) => [
      ...["aria-label", "lang", "data-day"].map((name) => element.getAttribute(name) ?? ""),
      ...Array.from(element.childNodes, (node) => (node.nodeType === Node.TEXT_NODE ? node.textContent! : ""))
    ]).filter((words) => words !== "")

  // The whole year at once, without the measuring that `parity` does.
  it("says the same as the reference in each of its 95 languages", async () => {
    const months = { captionLayout: "dropdown-months", numberOfMonths: 12, showWeekNumber: true } as const
    expect(locales).toHaveLength(95)
    // Under the same names, so an import from one is an import from the other.
    expect(Object.entries(calendarLocales).map(([name, { tag }]) => [name, tag]))
      .toEqual(Object.keys(cossLocales).map((name, index) => [name, locales[index]!.code]))
    for (const locale of locales) {
      const container = document.createElement("div")
      const root = createRoot(container)
      flushSync(() => root.render(<Reference {...months} defaultMonth={js("2026-01-01")} locale={locale} />))
      const Year = Html.component({ name: "Year", model: Schema.Null, message: Schema.Never }).make({
        init: () => null,
        update: ($) => $.model,
        view: (h) => calendar(h, { ...months, defaultMonth: utc("2026-01-01"), locale: ported(locale.code) })
      })
      const { html } = await Effect.runPromise(HtmlServer.renderToHtml(Year, {}))
      const effect = new DOMParser().parseFromString(html, "text/html")
      expect(wordsOf(effect.body), locale.code).toEqual(wordsOf(container))
      root.unmount()
    }
  }, 120_000)

  it("another region of a language, whose week can start on another day", async () => {
    const english = locales.find(({ code }) => code === "en-US")!
    for (const [code, weekStartsOn] of [["en-PH", 0], ["en-DE", 1]] as const) {
      const result = await compare({ locale: { ...english, code }, weekStartsOn }, { locale: code })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })

  it("Portugal numbers its weeks from Sunday, and week 1 is the first with four days", async () => {
    const { pt } = calendarLocales
    const portuguese = locales.find(({ code }) => code === "pt")!
    for (const month of ["2025-12-01", "2026-01-01", "2026-12-01"]) {
      for (const locale of [pt, { ...pt, tag: "pt-PT" }, "pt-PT"]) {
        const result = await compare({ locale: portuguese, month: js(month), showWeekNumber: true }, {
          locale,
          month: utc(month),
          showWeekNumber: true
        })
        const weeks = (html: string) =>
          Array.from(
            new DOMParser().parseFromString(html, "text/html").querySelectorAll("tbody th, tbody td"),
            (cell) => cell.textContent
          )
        expect(weeks(result.effectHtml)).toEqual(weeks(result.referenceHtml))
        if (locale === pt) expect(result.deviations).toEqual([])
      }
    }
  })

  it("other digits (numerals)", async () => {
    for (const numerals of ["arab", "deva"]) {
      const result = await compare({ ...spoken, numerals, selected: js(today) }, {
        ...spoken,
        numerals,
        selected: utc(today)
      })
      expect(result.referenceHtml).toContain(numerals === "arab" ? "July ١٥th" : "July १५th")
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    }
  })
})

describe("date picker", () => {
  it("nothing picked (p-date-picker-1)", async () => {
    const result = await expectPicker({
      reference: (
        <CossPopover open>
          <CossPopoverTrigger render={<CossButton className="w-full justify-start" variant="outline" />}>
            <CossCalendarIcon aria-hidden="true" />
            Pick a date
          </CossPopoverTrigger>
          <CossPopoverPopup align="start">
            <Reference />
          </CossPopoverPopup>
        </CossPopover>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, sideOffset: 4, align: "start" },
          onEmit: popoverEvents,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), class: "w-full justify-start", variant: "outline" })
                .children(CalendarIcon(h), "Pick a date"),
              PopoverPopup(h, popover)?.children(calendar(h, {}))
            )
        })
    })
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("a range over two months (p-date-picker-9)", async () => {
    const result = await expectPicker({
      reference: (
        <CossPopover open>
          <CossPopoverTrigger render={<CossButton className="w-full justify-start" variant="outline" />}>
            <CossCalendarIcon aria-hidden="true" />
            Jul 15, 2026 - Aug 04, 2026
          </CossPopoverTrigger>
          <CossPopoverPopup align="start">
            <Reference mode="range" numberOfMonths={2} selected={{ from: js(today), to: js("2026-08-04") }} />
          </CossPopoverPopup>
        </CossPopover>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, sideOffset: 4, align: "start" },
          onEmit: popoverEvents,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), class: "w-full justify-start", variant: "outline" })
                .children(CalendarIcon(h), "Jul 15, 2026 - Aug 04, 2026"),
              PopoverPopup(h, popover)?.children(
                calendar(h, {
                  mode: "range",
                  numberOfMonths: 2,
                  selected: { from: utc(today), to: utc("2026-08-04") }
                })
              )
            )
        })
    })
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("several dates, as badges (p-date-picker-7)", async () => {
    const days = ["2026-07-07", "2026-07-09", "2026-07-14", "2026-07-21"]
    const labels = ["Jul 7", "Jul 9", "Jul 14"]
    const result = await expectPicker({
      reference: (
        <CossPopover open>
          <CossPopoverTrigger render={<CossButton className="w-full justify-start" variant="outline" />}>
            <CossCalendarIcon className="shrink-0" />
            <span className="flex flex-wrap gap-1">
              {labels.map((label) => <CossBadge key={label} variant="secondary">{label}</CossBadge>)}
              <CossBadge variant="secondary">+1</CossBadge>
            </span>
          </CossPopoverTrigger>
          <CossPopoverPopup align="start">
            <Reference mode="multiple" selected={days.map(js)} />
          </CossPopoverPopup>
        </CossPopover>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, sideOffset: 4, align: "start" },
          onEmit: popoverEvents,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), class: "w-full justify-start", variant: "outline" })
                .children(
                  CalendarIcon(h, { class: "shrink-0" }),
                  h.span.class("flex flex-wrap gap-1").children(
                    labels.map((label) => Badge(h, { variant: "secondary" }).children(label)),
                    Badge(h, { variant: "secondary" }).children("+1")
                  )
                ),
              PopoverPopup(h, popover)?.children(calendar(h, { mode: "multiple", selected: days.map(utc) }))
            )
        })
    })
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("with presets next to the calendar (p-date-picker-4)", async () => {
    const presets = ["Today", "Tomorrow", "In 3 days", "In a week"]
    const result = await expectPicker({
      reference: (
        <CossPopover open>
          <CossPopoverTrigger render={<CossButton className="w-full justify-start" variant="outline" />}>
            <CossCalendarIcon aria-hidden="true" />
            July 15th, 2026
          </CossPopoverTrigger>
          <CossPopoverPopup align="start">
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
          </CossPopoverPopup>
        </CossPopover>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, sideOffset: 4, align: "start" },
          onEmit: popoverEvents,
          view: (popover) =>
            h.div.class(frame).children(
              Button(h, { element: PopoverTrigger(h, popover), class: "w-full justify-start", variant: "outline" })
                .children(CalendarIcon(h), "July 15th, 2026"),
              PopoverPopup(h, popover)?.children(
                h.div.class("flex max-sm:flex-col").children(
                  h.div.class("relative py-1 ps-1 max-sm:order-1 max-sm:border-t").children(
                    h.div.class("flex h-full flex-col sm:border-e sm:pe-3").children(
                      presets.map((preset) =>
                        Button(h, { class: "w-full justify-start", size: "sm", variant: "ghost" }).children(preset)
                      )
                    )
                  ),
                  calendar(h, { class: "max-sm:pb-3 sm:ps-2", month: utc(today), selected: utc(today) })
                )
              )
            )
        })
    })
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner > popover-popup: transform-origin "122.929px -4px" is "123px -4px"",
        "div[2] > popover-positioner > popover-popup: --transform-origin "122.92949999999999px -4px" is "123px -4px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("from a button in a date input (p-date-picker-5)", async () => {
    const inputClass =
      "*:[input]:[&::-webkit-calendar-picker-indicator]:hidden *:[input]:[&::-webkit-calendar-picker-indicator]:appearance-none"
    const result = await expectPicker({
      reference: (
        <CossPopover open>
          <CossInputGroup>
            <CossInputGroupInput aria-label="Select date" className={inputClass} readOnly type="date" value="2026-07-15" />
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
            <Reference month={js(today)} selected={js(today)} />
          </CossPopoverPopup>
        </CossPopover>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, align: "start", alignOffset: -4, sideOffset: 8 },
          onEmit: popoverEvents,
          view: (popover) =>
            h.div.class(frame).children(
              InputGroup(h).children(
                InputGroupInput(h, { class: inputClass, element: h.input.attrs({ readonly: "", type: "date" }) })
                  .attr("aria-label", "Select date").value("2026-07-15"),
                InputGroupAddon(h).children(
                  Button(h, { element: PopoverTrigger(h, popover), size: "icon-xs", variant: "ghost" })
                    .attr("aria-label", "Select date").children(CalendarIcon(h))
                )
              ),
              PopoverPopup(h, popover)?.children(calendar(h, { month: utc(today), selected: utc(today) }))
            )
        })
    })
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("from a button that looks like a select (p-date-picker-8)", async () => {
    const result = await expectPicker({
      reference: (
        <CossPopover open>
          <CossPopoverTrigger render={<CossSelectButton data-placeholder="" />}>Pick a date</CossPopoverTrigger>
          <CossPopoverPopup align="start">
            <Reference />
          </CossPopoverPopup>
        </CossPopover>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, sideOffset: 4, align: "start" },
          onEmit: popoverEvents,
          view: (popover) =>
            h.div.class(frame).children(
              SelectButton(h, { element: PopoverTrigger(h, popover) }).attr("data-placeholder", "").children("Pick a date"),
              PopoverPopup(h, popover)?.children(calendar(h, {}))
            )
        })
    })
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > popover-positioner > popover-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })
})
