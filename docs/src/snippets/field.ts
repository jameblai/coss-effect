// #region import
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { Field } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ UpdatedName: { name: Schema.String } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ name: Schema.String, edited: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ name: "", edited: false }),
  // #region update
  update: {
    UpdatedName: ($, { name }) => $.evolve({ name, edited: true })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Field(h, {
      props: { described: true, invalid: model.edited && model.name === "" },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children("Name"),
          Input(h, {
            element: field.control(h.input),
            props: { value: model.name },
            onUpdate: ({ value }) => Message.UpdatedName({ name: value })
          }).attrs({ placeholder: "Enter your name", type: "text" }),
          FieldDescription(h, field).children("Visible on your profile"),
          FieldError(h, field)?.children("Please enter a valid name")
        )
    })
  // #endregion
})
