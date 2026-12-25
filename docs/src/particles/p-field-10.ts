import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Textarea } from "#ui/textarea"
import type { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Field(h, {
    props: { described: true },
    view: (field) =>
      FieldRoot(h, field).children(
        FieldLabel(h, field).children("Bio"),
        Textarea(h, { element: field.control(h.textarea) }).attrs({
          maxlength: "500",
          placeholder: "Tell us about yourself…"
        }),
        FieldDescription(h, field).children("Write a short bio. Maximum 500 characters.")
      )
  })
