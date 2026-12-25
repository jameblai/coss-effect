import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
// #region import
import { Textarea } from "#ui/textarea"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Textarea(h).attr("placeholder", "Type your message here")
// #endregion

export const rows = <Msg>(h: Html.H<Msg>) =>
  // #region rows
  Textarea(h, { class: "*:field-sizing-fixed *:min-h-0" }).attr("rows", "2")
// #endregion

const Message = UiSchema.TaggedEnum({ UpdatedBio: { bio: Schema.String } })

const Bio = Html.component({
  name: "Bio",
  model: Schema.Struct({ bio: Schema.String, edited: Schema.Boolean }),
  message: Message
})

export const Value = Bio.make({
  init: () => ({ bio: "", edited: false }),
  // #region update
  update: {
    UpdatedBio: ($, { bio }) => $.evolve({ bio })
  },
  // #endregion
  view: (h, model) =>
    // #region value
    Textarea(h, {
      props: { value: model.bio },
      onUpdate: ({ value }) => Message.UpdatedBio({ bio: value })
    })
  // #endregion
})

export const InField = Bio.make({
  init: () => ({ bio: "", edited: false }),
  update: {
    UpdatedBio: ($, { bio }) => $.evolve({ bio, edited: true })
  },
  view: (h, model) =>
    // #region field
    Field(h, {
      props: { described: true, invalid: model.edited && model.bio === "" },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children("Bio"),
          Textarea(h, {
            element: field.control(h.textarea),
            props: { value: model.bio },
            onUpdate: ({ value }) => Message.UpdatedBio({ bio: value })
          }).attr("placeholder", "Tell us about yourself…"),
          FieldDescription(h, field).children("Write a short bio."),
          FieldError(h, field)?.children("This field is required.")
        )
    })
  // #endregion
})
