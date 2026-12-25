import { Icon } from "#lib/icons"
// #region import
import { Button } from "#ui/button"
import { CalendarRoot } from "#ui/calendar"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { DateTime, Schema } from "effect"
import { Calendar, Popover } from "effect/ui/kit"
// #endregion
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const CalendarIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "calendar", [
    ["path", { d: "M8 2v4" }],
    ["path", { d: "M16 2v4" }],
    ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2" }],
    ["path", { d: "M3 10h18" }]
  ])

const Message = UiSchema.TaggedEnum({
  RequestedOpenDate: {},
  RequestedCloseDate: {},
  PickedDate: { date: Schema.DateTimeUtc },
  RequestedMonth: { month: Schema.DateTimeUtc }
})

// #region format
const longDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" })
// #endregion

export const Usage = Html.component({
  name: "Usage",
  props: Schema.Struct({ today: Schema.DateTimeUtc }),
  model: Schema.Struct({
    open: Schema.Boolean,
    date: Schema.NullOr(Schema.DateTimeUtc),
    month: Schema.NullOr(Schema.DateTimeUtc)
  }),
  message: Message
}).make({
  init: () => ({ open: false, date: null, month: null }),
  // #region update
  update: {
    // The month of the picked date, or the one of today.
    RequestedOpenDate: ($) => $.evolve({ open: true, month: $.model.date }),
    RequestedCloseDate: ($) => $.evolve({ open: false }),
    PickedDate: ($, { date }) => $.evolve({ date }),
    RequestedMonth: ($, { month }) => $.evolve({ month })
  },
  // #endregion
  view: (h, model) => {
    const { today } = h.props
    return (
      // #region usage
      Popover(h, {
        props: { ...popoverDefaults, open: model.open, align: "start" },
        onEmit: {
          RequestedOpen: () => Message.RequestedOpenDate(),
          RequestedClose: () => Message.RequestedCloseDate(),
          Settled: () => undefined
        },
        view: (popover) =>
          h.div.children(
            Button(h, {
              element: PopoverTrigger(h, popover),
              class: "w-[280px] justify-start text-left font-normal",
              variant: "outline"
            }).children(
              CalendarIcon(h),
              model.date === null ? "Pick a date" : DateTime.formatIntl(model.date, longDate)
            ),
            PopoverPopup(h, popover)?.children(
              Calendar(h, {
                props: { value: model.date, month: model.month ?? today, today, locale: "en-US" },
                onEmit: {
                  Picked: ({ date }) => Message.PickedDate({ date }),
                  RequestedMonth: ({ month }) => Message.RequestedMonth({ month })
                },
                view: (calendar) => CalendarRoot(h, calendar)
              })
            )
          )
      })
      // #endregion
    )
  }
})
