import { Toggle } from "#ui/toggle"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ ToggledOption: { pressed: Schema.Boolean } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ pressed: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ pressed: false }),
  update: {
    ToggledOption: ($, { pressed }) => $.evolve({ pressed })
  },
  view: (h, model) =>
    Toggle(h, {
      size: "sm",
      variant: "outline",
      props: { pressed: model.pressed },
      onToggle: ({ pressed }) => ParticleMessage.ToggledOption({ pressed })
    }).children("Small")
})
