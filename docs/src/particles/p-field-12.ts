import { Checkbox } from "#ui/checkbox"
import { FieldLabel, FieldRoot } from "#ui/field"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({ ToggledTerms: { checked: Schema.Boolean } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ accepted: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ accepted: false }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ accepted: checked })
  },
  view: (h, model) =>
    Field(h, {
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children(
            Checkbox(h, {
              element: field.control(h.button),
              props: { checked: model.accepted },
              onToggle: ({ checked }) => ParticleMessage.ToggledTerms({ checked })
            }),
            "Accept terms and conditions"
          )
        )
    })
})
