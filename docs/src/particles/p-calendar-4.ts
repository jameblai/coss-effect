import { CalendarRoot } from "#ui/calendar"
import { DateTime, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar } from "effect/ui/kit"

const firstDay = DateTime.makeUnsafe("1930-01-01")
const lastDay = DateTime.makeUnsafe("2030-12-31")

const ParticleMessage = UiSchema.TaggedEnum({
  ReceivedToday: { today: Schema.DateTimeUtc },
  PickedDate: { date: Schema.DateTimeUtc },
  RequestedMonth: { month: Schema.DateTimeUtc }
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
    month: Schema.NullOr(Schema.DateTimeUtc)
  }),
  message: ParticleMessage
}).make({
  init: ($) => $.set({ today: null, date: null, month: null }).run(ReadToday.make()),
  update: {
    ReceivedToday: ($, { today }) => $.evolve({ today, date: today }),
    PickedDate: ($, { date }) => $.evolve({ date }),
    RequestedMonth: ($, { month }) => $.evolve({ month })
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
            captionLayout: "dropdown",
            startMonth: firstDay,
            endMonth: lastDay,
            locale: "en-US",
            onMonthChange: ({ month }) => ParticleMessage.RequestedMonth({ month })
          })
      })
    )
})
