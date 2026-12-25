// #region import
import {
  PopoverClose,
  popoverDefaults,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger
} from "#ui/popover"
import { Popover } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ RequestedOpenPopover: {}, RequestedClosePopover: {} })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  // #region update
  update: {
    RequestedOpenPopover: ($) => $.evolve({ open: true }),
    RequestedClosePopover: ($) => $.evolve({ open: false })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Popover(h, {
      props: { ...popoverDefaults, open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenPopover(),
        RequestedClose: () => Message.RequestedClosePopover(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.children(
          PopoverTrigger(h, popover).children("Open Popover"),
          PopoverPopup(h, popover)?.children(
            PopoverTitle(h, popover).children("Popover Title"),
            PopoverDescription(h, popover).children("Popover Description"),
            PopoverClose(h, popover).children("Close")
          )
        )
    })
  // #endregion
})
