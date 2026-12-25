import { Label } from "#ui/label"
import { Switch } from "#ui/switch"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ ToggledMarketing: { checked: Schema.Boolean } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ marketing: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ marketing: false }),
  update: {
    ToggledMarketing: ($, { checked }) => $.evolve({ marketing: checked })
  },
  view: (h, model) =>
    Label(h).children(
      Switch(h, {
        props: { checked: model.marketing },
        onToggle: ({ checked }) => ParticleMessage.ToggledMarketing({ checked })
      }),
      "Marketing emails"
    )
})
