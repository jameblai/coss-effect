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
  init: () => ({ notifications: false }),
  update: {
    ToggledNotifications: ($, { checked }) => $.evolve({ notifications: checked })
  },
  view: (h, model) =>
    Switch(h, {
      class: "[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]",
      props: { checked: model.notifications },
      onToggle: ({ checked }) => ParticleMessage.ToggledNotifications({ checked })
    }).attr("aria-label", "Notifications")
})
