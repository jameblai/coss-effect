import { FieldLabel, FieldRoot } from "#ui/field"
import { Switch } from "#ui/switch"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({ ToggledNotifications: { checked: Schema.Boolean } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ notifications: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ notifications: false }),
  update: {
    ToggledNotifications: ($, { checked }) => $.evolve({ notifications: checked })
  },
  view: (h, model) =>
    Field(h, {
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children(
            Switch(h, {
              element: field.control(h.button),
              props: { checked: model.notifications },
              onToggle: ({ checked }) => ParticleMessage.ToggledNotifications({ checked })
            }),
            "Email notifications"
          )
        )
    })
})
