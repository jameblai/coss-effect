import { Label } from "#ui/label"
import { Switch } from "#ui/switch"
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
        "flex items-center gap-6 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50"
    }).children(
      h.div.class("flex flex-col gap-1").children(
        h.p.children("Enable notifications"),
        h.p.class("text-muted-foreground text-xs").children("You can enable or disable notifications at any time.")
      ),
      Switch(h, {
        class: "[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]",
        props: { checked: model.notifications },
        onToggle: ({ checked }) => ParticleMessage.ToggledNotifications({ checked })
      })
    )
})
