import { Checkbox } from "#ui/checkbox"
import { Label } from "#ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ ToggledNotifications: { checked: Schema.Boolean } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ notifications: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ notifications: true }),
  update: {
    ToggledNotifications: ($, { checked }) => $.evolve({ notifications: checked })
  },
  view: (h, model) =>
    Label(h, {
      class:
        "flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50"
    }).children(
      Checkbox(h, {
        props: { checked: model.notifications },
        onToggle: ({ checked }) => ParticleMessage.ToggledNotifications({ checked })
      }),
      h.div.class("flex flex-col gap-1").children(
        h.p.children("Enable notifications"),
        h.p.class("text-muted-foreground text-xs").children("You can enable or disable notifications at any time.")
      )
    )
})
