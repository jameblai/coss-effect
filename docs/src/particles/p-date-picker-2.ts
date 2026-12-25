import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { CalendarRoot } from "#ui/calendar"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { DateTime, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover, RangeCalendar } from "effect/ui/kit"

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC"
})

const Range = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })

const ParticleMessage = UiSchema.TaggedEnum({
  ReceivedToday: { today: Schema.DateTimeUtc },
  RequestedOpenRange: {},
  RequestedCloseRange: {},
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
    open: Schema.Boolean,
    range: Schema.NullOr(Range),
    month: Schema.NullOr(Schema.DateTimeUtc)
  }),
  message: ParticleMessage
}).make({
  init: ($) => $.set({ today: null, open: false, range: null, month: null }).run(ReadToday.make()),
  update: {
    ReceivedToday: ($, { today }) => $.evolve({ today }),
    RequestedOpenRange: ($) => $.evolve({ open: true, month: $.model.range?.start ?? null }),
    RequestedCloseRange: ($) => $.evolve({ open: false }),
    PickedRange: ($, { range }) => $.evolve({ range }),
    RequestedMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    Popover(h, {
      props: { ...popoverDefaults, open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenRange(),
        RequestedClose: () => ParticleMessage.RequestedCloseRange(),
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
              model.range === null
                ? "Pick a date range"
                : `${DateTime.formatIntl(model.range.start, shortDate)} - ${
                  DateTime.formatIntl(model.range.end, shortDate)
                }`
            ),
          PopoverPopup(h, popover)?.children(
            model.today !== null && RangeCalendar(h, {
              props: { value: model.range, month: model.month ?? model.today, today: model.today, locale: "en-US" },
              onEmit: {
                Picked: ({ start, end }) => ParticleMessage.PickedRange({ range: { start, end } }),
                RequestedMonth: ({ month }) => ParticleMessage.RequestedMonth({ month })
              },
              view: (calendar) => CalendarRoot(h, calendar)
            })
          )
        )
    })
})
