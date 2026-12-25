import { CalendarRoot } from "#ui/calendar"
import { DateTime, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RangeCalendar } from "effect/ui/kit"

const Range = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })

const ParticleMessage = UiSchema.TaggedEnum({
  ReceivedToday: { today: Schema.DateTimeUtc },
  PickedRange: { range: Range },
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
    range: Schema.NullOr(Range),
    month: Schema.NullOr(Schema.DateTimeUtc)
  }),
  message: ParticleMessage
}).make({
  init: ($) => $.set({ today: null, range: null, month: null }).run(ReadToday.make()),
  update: {
    ReceivedToday: ($, { today }) =>
      $.evolve({ today, range: { start: today, end: DateTime.add(today, { days: 7 }) } }),
    PickedRange: ($, { range }) => $.evolve({ range }),
    RequestedMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    h.div.children(
      model.today !== null && RangeCalendar(h, {
        props: { value: model.range, month: model.month ?? model.today, today: model.today, locale: "en-US" },
        onEmit: {
          Picked: ({ start, end }) => ParticleMessage.PickedRange({ range: { start, end } }),
          RequestedMonth: ({ month }) => ParticleMessage.RequestedMonth({ month })
        },
        view: (calendar) => CalendarRoot(h, calendar)
      })
    )
})
