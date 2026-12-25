import { Checkbox } from "#ui/checkbox"
import { Label } from "#ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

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
    Label(h).children(
      Checkbox(h, {
        props: { checked: model.accepted },
        onToggle: ({ checked }) => ParticleMessage.ToggledTerms({ checked })
      }),
      "Accept terms and conditions"
    )
})
