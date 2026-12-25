// #region import
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { Field, Form } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ SubmittedForm: { email: Schema.String } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ invalid: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ invalid: false }),
  // #region update
  update: {
    SubmittedForm: ($, { email }) => $.evolve({ invalid: !email.includes("@") })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Form(h, {
      onEmit: {
        Submitted: ({ fields }) => Message.SubmittedForm({ email: fields["email"] ?? "" })
      },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full flex-col gap-4" }).children(
          Field(h, {
            props: { invalid: model.invalid },
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Email"),
                Input(h, { element: field.control(h.input) }).attrs({ name: "email", type: "email" }),
                FieldError(h, field)?.children("Please enter a valid email.")
              )
          })
        )
    })
  // #endregion
})
