// #region import
import { Input } from "#ui/input"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Input(h).attr("placeholder", "Enter text")
// #endregion

const Message = UiSchema.TaggedEnum({ UpdatedEmail: { email: Schema.String } })

export const Value = Html.component({
  name: "Value",
  model: Schema.Struct({ email: Schema.String }),
  message: Message
}).make({
  init: () => ({ email: "" }),
  // #region update
  update: {
    UpdatedEmail: ($, { email }) => $.evolve({ email })
  },
  // #endregion
  view: (h, model) =>
    // #region value
    Input(h, {
      props: { value: model.email },
      onUpdate: ({ value }) => Message.UpdatedEmail({ email: value })
    }).attrs({ placeholder: "you@example.com", type: "email" })
  // #endregion
})
