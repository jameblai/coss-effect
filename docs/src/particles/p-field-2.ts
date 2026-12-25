import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedPassword: { empty: Schema.Boolean },
  PressedEnter: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ empty: Schema.Boolean, invalid: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ empty: true, invalid: false }),
  update: {
    UpdatedPassword: ($, { empty }) => $.evolve({ empty, invalid: false }),
    PressedEnter: ($) => $.evolve({ invalid: $.model.empty })
  },
  view: (h, model) =>
    Field(h, {
      props: { invalid: model.invalid },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children("Password ", h.span.class("text-destructive-foreground").children("*")),
          Input(h, { element: field.control(h.input) })
            .attrs({ placeholder: "Enter password", required: "", type: "password" })
            .on("input", ({ value }) => ParticleMessage.UpdatedPassword({ empty: value === "" }))
            .on("keydown", ({ key }) => key === "Enter" ? ParticleMessage.PressedEnter() : undefined),
          FieldError(h, field)?.children("Please fill out this field.")
        )
    })
})
