import { Icon } from "#lib/icons"
import { Toggle } from "#ui/toggle"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ ToggledBold: { pressed: Schema.Boolean } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ bold: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ bold: false }),
  update: {
    ToggledBold: ($, { pressed }) => $.evolve({ bold: pressed })
  },
  view: (h, model) =>
    Toggle(h, {
      variant: "outline",
      props: { pressed: model.bold },
      onToggle: ({ pressed }) => ParticleMessage.ToggledBold({ pressed })
    })
      .attr("aria-label", "Toggle bold")
      .children(Icon(h, "bold", [
        ["path", { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" }]
      ]))
})
