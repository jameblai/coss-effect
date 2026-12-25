import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { CalendarRoot } from "#ui/calendar"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { DateTime, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar, Popover } from "effect/ui/kit"

const longDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" })

const ParticleMessage = UiSchema.TaggedEnum({
  ReceivedToday: { today: Schema.DateTimeUtc },
  RequestedOpenDate: {},
  RequestedCloseDate: {},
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
    open: Schema.Boolean,
    date: Schema.NullOr(Schema.DateTimeUtc),
    month: Schema.NullOr(Schema.DateTimeUtc)
  }),
  message: ParticleMessage
}).make({
  init: ($) => $.set({ today: null, open: false, date: null, month: null }).run(ReadToday.make()),
  update: {
    ReceivedToday: ($, { today }) => $.evolve({ today }),
    RequestedOpenDate: ($) => $.evolve({ open: true, month: $.model.date }),
    RequestedCloseDate: ($) => $.evolve({ open: false }),
    PickedDate: ($, { date }) => $.evolve({ date, open: false }),
    RequestedMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    Popover(h, {
      props: { ...popoverDefaults, open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenDate(),
        RequestedClose: () => ParticleMessage.RequestedCloseDate(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.children(
          Button(h, { element: PopoverTrigger(h, popover), class: "w-full justify-start", variant: "outline" })
            .children(
              Icon(h, "calendar", [
                ["path", { d: "M8 2v4" }],
                ["path", { d: "M16 2v4" }],
                ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2" }],
                ["path", { d: "M3 10h18" }]
              ]),
              model.date === null ? "Pick a date" : DateTime.formatIntl(model.date, longDate)
            ),
          PopoverPopup(h, popover)?.children(
            model.today !== null && Calendar(h, {
              props: { value: model.date, month: model.month ?? model.today, today: model.today, locale: "en-US" },
              onEmit: {
                Picked: ({ date }) => ParticleMessage.PickedDate({ date }),
                RequestedMonth: ({ month }) => ParticleMessage.RequestedMonth({ month })
              },
              view: (calendar) => CalendarRoot(h, calendar)
            })
          )
        )
    })
})
