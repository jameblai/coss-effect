import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import type { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Field(h, {
    props: { described: true, disabled: true },
    view: (field) =>
      FieldRoot(h, field).children(
        FieldLabel(h, field).children("Email"),
        Input(h, { element: field.control(h.input) }).attrs({ placeholder: "Enter your email", type: "email" }),
        FieldDescription(h, field).children("This field is currently disabled.")
      )
  })
