import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import type { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Field(h, {
    props: { described: true },
    view: (field) =>
      FieldRoot(h, field).children(
        FieldLabel(h, field).children("Name"),
        Input(h, { element: field.control(h.input) }).attrs({ placeholder: "Enter your name", type: "text" }),
        FieldDescription(h, field).children("Visible on your profile")
      )
  })
