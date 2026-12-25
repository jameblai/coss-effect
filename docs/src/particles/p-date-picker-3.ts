import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { CalendarRoot } from "#ui/calendar"
import { comboboxDefaults, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxPopup } from "#ui/combobox"
import { FieldLabel, FieldRoot } from "#ui/field"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { DateTime, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Calendar, Combobox, Field, Popover } from "effect/ui/kit"

const longDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" })
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" })
const firstYear = 1900
const firstDay = DateTime.makeUnsafe({ year: firstYear, month: 1, day: 1 })

/** The months of the shown year and every year, up to today. */
const optionsOf = (shown: DateTime.Utc, today: DateTime.Utc) => ({
  month: Array.from({ length: 12 }, (_, index) => {
    const month = DateTime.setPartsUtc(shown, { month: index + 1 })
    return {
      label: DateTime.formatIntl(month, monthName),
      value: String(index + 1),
      disabled: DateTime.isGreaterThan(month, today)
    }
  }),
  year: Array.from({ length: DateTime.getPartUtc(today, "year") - firstYear + 1 }, (_, index) => ({
    label: String(firstYear + index),
    value: String(firstYear + index)
  }))
})

const Unit = Schema.Literals(["month", "year"])

const inputs = { month: Html.ref("MonthInput", "input"), year: Html.ref("YearInput", "input") }

const ParticleMessage = UiSchema.TaggedEnum({
  ReceivedToday: { today: Schema.DateTimeUtc },
  RequestedOpenDate: {},
  RequestedCloseDate: {},
  PickedDate: { date: Schema.DateTimeUtc },
  RequestedMonth: { month: Schema.DateTimeUtc },
  RequestedOpenDropdown: { unit: Unit },
  RequestedCloseDropdown: {},
  FocusedDropdown: { unit: Unit },
  TypedInDropdown: { unit: Unit, text: Schema.String }
})

// The day it is for the reader, which only the browser knows.
const ReadToday = Command.make("ReadToday", {}, () =>
  DateTime.nowInCurrentZone.pipe(
    DateTime.withCurrentZoneLocal,
    Effect.map((now) => ParticleMessage.ReceivedToday({ today: DateTime.removeTime(now) }))
  ))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    today: Schema.NullOr(Schema.DateTimeUtc),
    open: Schema.Boolean,
    date: Schema.NullOr(Schema.DateTimeUtc),
    month: Schema.NullOr(Schema.DateTimeUtc),
    dropdown: Schema.NullOr(Unit),
    typed: Schema.NullOr(Schema.Struct({ unit: Unit, text: Schema.String }))
  }),
  message: ParticleMessage
}).make({
  init: ($) =>
    $.set({ today: null, open: false, date: null, month: null, dropdown: null, typed: null }).run(ReadToday.make()),
  update: {
    ReceivedToday: ($, { today }) => $.evolve({ today }),
    RequestedOpenDate: ($) => $.evolve({ open: true, month: $.model.date, typed: null }),
    RequestedCloseDate: ($) => $.evolve({ open: false }),
    PickedDate: ($, { date }) => $.evolve({ date }),
    RequestedMonth: ($, { month }) => $.evolve({ month, typed: null }),
    RequestedOpenDropdown: ($, { unit }) => $.evolve({ dropdown: unit }),
    RequestedCloseDropdown: ($) => $.evolve({ dropdown: null }),
    FocusedDropdown: ($, { unit }) => $.run(HtmlCommand.Select.make({ ref: inputs[unit] }).pipe(Command.asNoop)),
    TypedInDropdown: ($, { unit, text }) => $.evolve({ typed: { unit, text } })
  },
  view: (h, model) => {
    const { today } = model
    return Field(h, {
      view: (field) =>
        Popover(h, {
          props: { ...popoverDefaults, open: model.open },
          onEmit: {
            RequestedOpen: () => ParticleMessage.RequestedOpenDate(),
            RequestedClose: () => ParticleMessage.RequestedCloseDate(),
            Settled: () => undefined
          },
          view: (popover) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Start date"),
              Button(h, {
                element: PopoverTrigger(h, popover, { element: field.control(h.button) }),
                class: "w-full justify-start",
                variant: "outline"
              }).children(
                Icon(h, "calendar", [
                  ["path", { d: "M8 2v4" }],
                  ["path", { d: "M16 2v4" }],
                  ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2" }],
                  ["path", { d: "M3 10h18" }]
                ]),
                model.date === null ? "Pick a date" : DateTime.formatIntl(model.date, longDate)
              ),
              PopoverPopup(h, popover)?.children(
                today !== null && Calendar(h, {
                  props: {
                    value: model.date,
                    month: model.month ?? today,
                    today,
                    locale: "en-US",
                    min: firstDay,
                    max: DateTime.endOf(today, "month")
                  },
                  onEmit: {
                    Picked: ({ date }) => ParticleMessage.PickedDate({ date }),
                    RequestedMonth: ({ month }) => ParticleMessage.RequestedMonth({ month })
                  },
                  view: (calendar) =>
                    CalendarRoot(h, calendar, {
                      // Without the days after this month.
                      classNames: { day_button: "data-disabled:hidden" },
                      caption: ({ month }) => {
                        const options = optionsOf(month, today)
                        return Unit.literals.map((unit) => {
                          const value = String(DateTime.getPartUtc(month, unit))
                          const label = options[unit].find((option) => option.value === value)?.label ?? value
                          return Combobox(h, {
                            key: unit,
                            props: {
                              ...comboboxDefaults,
                              open: model.dropdown === unit,
                              value,
                              inputValue: model.typed?.unit === unit ? model.typed.text : label,
                              items: options[unit],
                              autoHighlight: true
                            },
                            onEmit: {
                              RequestedOpen: () => ParticleMessage.RequestedOpenDropdown({ unit }),
                              RequestedClose: () => ParticleMessage.RequestedCloseDropdown(),
                              // Clearing the text picks `null`: the calendar stays at its month.
                              Picked: ({ value }) =>
                                value === null
                                  ? undefined
                                  : ParticleMessage.RequestedMonth({
                                    month: DateTime.min(DateTime.setPartsUtc(month, { [unit]: Number(value) }), today)
                                  }),
                              RequestedInputValue: ({ inputValue }) =>
                                ParticleMessage.TypedInDropdown({ unit, text: inputValue }),
                              Highlighted: () => undefined,
                              Settled: () => undefined
                            },
                            view: (combobox) =>
                              h.div.class("w-full").children(
                                ComboboxInput(h, combobox, {
                                  element: h.input.ref(inputs[unit]).on(
                                    "focus",
                                    ParticleMessage.FocusedDropdown({ unit })
                                  ),
                                  class: "**:[input]:w-0 **:[input]:flex-1"
                                }).attr("aria-label", `Choose the ${unit}`),
                                ComboboxPopup(h, combobox).children(
                                  ComboboxEmpty(h, combobox).children("No items found."),
                                  ComboboxList(h, combobox, {
                                    children: combobox.items.map(({ label, value }) =>
                                      ComboboxItem(h, combobox, { value }).children(label)
                                    )
                                  })
                                )
                              )
                          })
                        })
                      }
                    })
                })
              )
            )
        })
    })
  }
})
