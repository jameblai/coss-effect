import { CalendarRoot } from "#ui/calendar"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { DateTime, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar, Select } from "effect/ui/kit"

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

const ParticleMessage = UiSchema.TaggedEnum({
  ReceivedToday: { today: Schema.DateTimeUtc },
  PickedDate: { date: Schema.DateTimeUtc },
  RequestedMonth: { month: Schema.DateTimeUtc },
  RequestedOpenDropdown: { unit: Unit },
  RequestedCloseDropdown: {}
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
    open: Schema.NullOr(Unit)
  }),
  message: ParticleMessage
}).make({
  init: ($) => $.set({ today: null, date: null, month: null, open: null }).run(ReadToday.make()),
  update: {
    ReceivedToday: ($, { today }) => $.evolve({ today, date: today }),
    PickedDate: ($, { date }) => $.evolve({ date }),
    RequestedMonth: ($, { month }) => $.evolve({ month }),
    RequestedOpenDropdown: ($, { unit }) => $.evolve({ open: unit }),
    RequestedCloseDropdown: ($) => $.evolve({ open: null })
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
              Unit.literals.map((unit) =>
                Select(h, {
                  key: unit,
                  props: {
                    ...selectDefaults,
                    open: model.open === unit,
                    value: String(DateTime.getPartUtc(month, unit)),
                    items: options[unit]
                  },
                  onEmit: {
                    RequestedOpen: () => ParticleMessage.RequestedOpenDropdown({ unit }),
                    RequestedClose: () => ParticleMessage.RequestedCloseDropdown(),
                    Picked: ({ value }) =>
                      ParticleMessage.RequestedMonth({ month: DateTime.setPartsUtc(month, { [unit]: Number(value) }) }),
                    Settled: () => undefined
                  },
                  view: (select) =>
                    h.div.class("w-full").children(
                      SelectTrigger(h, select, { class: "min-w-none" }).attr("aria-label", `Choose the ${unit}`)
                        .children(SelectValue(h, select)),
                      SelectPopup(h, select).children(
                        options[unit].map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                      )
                    )
                })
              )
          })
      })
    )
})
