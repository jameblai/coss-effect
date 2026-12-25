import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({ UpdatedPassword: { empty: Schema.Boolean } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ missing: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ missing: false }),
  update: {
    UpdatedPassword: ($, { empty }) => $.evolve({ missing: empty })
  },
  view: (h, model) =>
    Field(h, {
      props: { invalid: model.missing },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children("Password ", h.span.class("text-destructive-foreground").children("*")),
          Input(h, { element: field.control(h.input) })
            .attrs({ placeholder: "Enter password", required: "", type: "password" })
            .on("input", ({ value }) => ParticleMessage.UpdatedPassword({ empty: value === "" })),
          FieldError(h, field)?.children("Please fill out this field.")
        )
    })
})
