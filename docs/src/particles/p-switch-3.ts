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
  init: () => ({ marketing: true }),
  update: {
    ToggledMarketing: ($, { checked }) => $.evolve({ marketing: checked })
  },
  view: (h, model) =>
    h.div.class("flex items-start gap-2").children(
      Switch(h, {
        props: { checked: model.marketing },
        onToggle: ({ checked }) => ParticleMessage.ToggledMarketing({ checked })
      }).attr("id", "p-switch-3-marketing"),
      h.div.class("flex flex-col gap-1").children(
        Label(h).attr("for", "p-switch-3-marketing").children("Marketing emails"),
        h.p.class("text-muted-foreground text-xs").children(
          "By enabling marketing emails, you agree to receive emails."
        )
      )
    )
})
