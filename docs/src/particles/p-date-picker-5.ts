import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { CalendarRoot } from "#ui/calendar"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { PopoverPopup, PopoverTrigger } from "#ui/popover"
import { DateTime, Effect, Option, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar, Popover } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  ReceivedToday: { today: Schema.DateTimeUtc },
  RequestedOpenDate: {},
  RequestedCloseDate: {},
  PickedDate: { date: Schema.DateTimeUtc },
  TypedDate: { text: Schema.String },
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
    PickedDate: ($, { date }) => $.evolve({ date }),
    // The browser gives a whole date, "2026-12-25", or nothing.
    TypedDate: ($, { text }) => {
      const date = Option.getOrNull(DateTime.make(text))
      return $.evolve({ date, month: date })
    },
    RequestedMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, align: "start", alignOffset: -4, sideOffset: 8 },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenDate(),
        RequestedClose: () => ParticleMessage.RequestedCloseDate(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.children(
          InputGroup(h).children(
            InputGroupInput(h, {
              class:
                "*:[input]:[&::-webkit-calendar-picker-indicator]:hidden *:[input]:[&::-webkit-calendar-picker-indicator]:appearance-none",
              element: h.input.attr("type", "date"),
              props: { value: model.date === null ? "" : DateTime.formatIsoDateUtc(model.date) },
              onUpdate: ({ value }) => ParticleMessage.TypedDate({ text: value })
            }).attr("aria-label", "Select date"),
            InputGroupAddon(h).children(
              Button(h, { element: PopoverTrigger(h, popover), size: "icon-xs", variant: "ghost" })
                .attr("aria-label", "Select date").children(Icon(h, "calendar", [
                  ["path", { d: "M8 2v4" }],
                  ["path", { d: "M16 2v4" }],
                  ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2" }],
                  ["path", { d: "M3 10h18" }]
                ]))
            )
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
