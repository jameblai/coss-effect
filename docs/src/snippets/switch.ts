// #region import
import { Label } from "#ui/label"
import { Switch } from "#ui/switch"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ ToggledNotifications: { checked: Schema.Boolean } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ notifications: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ notifications: false }),
  // #region update
  update: {
    ToggledNotifications: ($, { checked }) => $.evolve({ notifications: checked })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Label(h).children(
      Switch(h, {
        props: { checked: model.notifications },
        onToggle: ({ checked }) => Message.ToggledNotifications({ checked })
      }),
      "Notifications"
    )
  // #endregion
})
