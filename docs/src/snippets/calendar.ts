// #region import
import { CalendarRoot } from "#ui/calendar"
import { Calendar } from "effect/ui/kit"
// #endregion
import type { CalendarParts } from "#ui/calendar"
import { DateTime, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  ReceivedToday: { today: Schema.DateTimeUtc },
  PickedDate: { date: Schema.DateTimeUtc },
  RequestedMonth: { month: Schema.DateTimeUtc }
})

// #region today
const ReadToday = Command.make("ReadToday", {}, () =>
  DateTime.nowInCurrentZone.pipe(
    DateTime.withCurrentZoneLocal,
    Effect.map((now) => Message.ReceivedToday({ today: DateTime.removeTime(now) }))
  ))
// #endregion

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({
    today: Schema.NullOr(Schema.DateTimeUtc),
    date: Schema.NullOr(Schema.DateTimeUtc),
    month: Schema.NullOr(Schema.DateTimeUtc)
  }),
  message: Message
}).make({
  // #region init
  init: ($) => $.set({ today: null, date: null, month: null }).run(ReadToday.make()),
  // #endregion
  // #region update
  update: {
    ReceivedToday: ($, { today }) => $.evolve({ today }),
    PickedDate: ($, { date }) => $.evolve({ date }),
    RequestedMonth: ($, { month }) => $.evolve({ month })
  },
  // #endregion
  view: (h, model) =>
    h.div.children(
      // #region usage
      model.today !== null && Calendar(h, {
        props: { value: model.date, month: model.month ?? model.today, today: model.today, locale: "en-US" },
        onEmit: {
          Picked: ({ date }) => Message.PickedDate({ date }),
          RequestedMonth: ({ month }) => Message.RequestedMonth({ month })
        },
        view: (calendar) => CalendarRoot(h, calendar)
      })
      // #endregion
    )
})

export const cellSize = <Msg>(h: Html.H<Msg>, calendar: CalendarParts) =>
  // #region cell-size
  CalendarRoot(h, calendar, { class: "[--cell-size:--spacing(11)]" })
// #endregion

export const cellSizeResponsive = <Msg>(h: Html.H<Msg>, calendar: CalendarParts) =>
  // #region cell-size-responsive
  CalendarRoot(h, calendar, { class: "[--cell-size:--spacing(11)] sm:[--cell-size:--spacing(10)]" })
// #endregion
