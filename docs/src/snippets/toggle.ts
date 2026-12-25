// #region import
import { Toggle } from "#ui/toggle"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ ToggledOption: { pressed: Schema.Boolean } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ pressed: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ pressed: false }),
  // #region update
  update: {
    ToggledOption: ($, { pressed }) => $.evolve({ pressed })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Toggle(h, {
      props: { pressed: model.pressed },
      onToggle: ({ pressed }) => Message.ToggledOption({ pressed })
    }).children("Toggle")
  // #endregion
})
