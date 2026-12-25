import { Button } from "#ui/button"
// #region import
import { anchoredToastManager, toastManager } from "#ui/toast"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  CreatedEvent: { id: Schema.String },
  SavedDraft: {},
  CopiedText: {},
  CopiedLink: {}
})

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Null,
  message: Message
}).make({
  init: () => null,
  update: {
    // #region stacked
    CreatedEvent: ($, { id }) =>
      $.send(toastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: `event-${id}`,
          title: "Event has been created",
          description: "Monday, January 3rd at 6:00pm"
        }
      }),
    // #endregion
    // #region deduplicated
    SavedDraft: ($) =>
      $.send(toastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: "save-status",
          title: "Saved",
          description: "Your draft was updated."
        }
      }),
    // #endregion
    // #region anchored
    CopiedText: ($) =>
      $.send(anchoredToastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: "copied",
          title: "Copied!",
          positionerProps: { anchor: "copy-button" }
        }
      }),
    // #endregion
    // #region tooltip-style
    CopiedLink: ($) =>
      $.send(anchoredToastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: "copied",
          title: "Copied!",
          positionerProps: { anchor: "copy-button" },
          data: { tooltipStyle: true }
        }
      })
    // #endregion
  },
  view: (h) => Button(h, { onPress: Message.SavedDraft() }).children("Save")
})
