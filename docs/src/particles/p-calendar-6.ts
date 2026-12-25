import { CalendarRoot } from "#ui/calendar"
import { comboboxDefaults, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxPopup } from "#ui/combobox"
import { DateTime, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Calendar, Combobox } from "effect/ui/kit"

const firstDay = DateTime.makeUnsafe("1930-01-01")
const lastDay = DateTime.makeUnsafe("2030-12-31")
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" })

const options = {
  month: Array.from({ length: 12 }, (_, index) => ({
    label: DateTime.formatIntl(DateTime.setPartsUtc(firstDay, { month: index + 1 }), monthName),
    value: String(index + 1)
  })),
  year: Array.from({ length: 101 }, (_, index) => ({ label: String(1930 + index), value: String(1930 + index) }))
}

const Unit = Schema.Literals(["month", "year"])

const inputs = { month: Html.ref("MonthInput", "input"), year: Html.ref("YearInput", "input") }

const ParticleMessage = UiSchema.TaggedEnum({
  ReceivedToday: { today: Schema.DateTimeUtc },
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
    date: Schema.NullOr(Schema.DateTimeUtc),
    month: Schema.NullOr(Schema.DateTimeUtc),
    open: Schema.NullOr(Unit),
    typed: Schema.NullOr(Schema.Struct({ unit: Unit, text: Schema.String }))
  }),
  message: ParticleMessage
}).make({
  init: ($) => $.set({ today: null, date: null, month: null, open: null, typed: null }).run(ReadToday.make()),
  update: {
    ReceivedToday: ($, { today }) => $.evolve({ today, date: today }),
    PickedDate: ($, { date }) => $.evolve({ date }),
    RequestedMonth: ($, { month }) => $.evolve({ month, typed: null }),
    RequestedOpenDropdown: ($, { unit }) => $.evolve({ open: unit }),
    RequestedCloseDropdown: ($) => $.evolve({ open: null }),
    FocusedDropdown: ($, { unit }) => $.run(HtmlCommand.Select.make({ ref: inputs[unit] }).pipe(Command.asNoop)),
    TypedInDropdown: ($, { unit, text }) => $.evolve({ typed: { unit, text } })
  },
  view: (h, model) =>
    h.div.children(
      model.today !== null && Calendar(h, {
        props: {
          value: model.date,
          month: model.month ?? model.today,
          today: model.today,
          locale: "en-US",
          min: firstDay,
          max: lastDay
        },
        onEmit: {
          Picked: ({ date }) => ParticleMessage.PickedDate({ date }),
          RequestedMonth: ({ month }) => ParticleMessage.RequestedMonth({ month })
        },
        view: (calendar) =>
          CalendarRoot(h, calendar, {
            // Without the days before the first month and after the last.
            classNames: { day_button: "data-disabled:hidden" },
            caption: ({ month }) =>
              Unit.literals.map((unit) => {
                const value = String(DateTime.getPartUtc(month, unit))
                const label = options[unit].find((option) => option.value === value)?.label ?? value
                return Combobox(h, {
                  key: unit,
                  props: {
                    ...comboboxDefaults,
                    open: model.open === unit,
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
                          month: DateTime.setPartsUtc(month, { [unit]: Number(value) })
                        }),
                    RequestedInputValue: ({ inputValue }) =>
                      ParticleMessage.TypedInDropdown({ unit, text: inputValue }),
                    Highlighted: () => undefined,
                    Settled: () => undefined
                  },
                  view: (combobox) =>
                    h.div.class("w-full").children(
                      ComboboxInput(h, combobox, {
                        element: h.input.ref(inputs[unit]).on("focus", ParticleMessage.FocusedDropdown({ unit })),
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
          })
      })
    )
})
