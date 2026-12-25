import { Button } from "#ui/button"
import { toastManager } from "#ui/toast"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ ClickedSave: {} })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Null,
  message: ParticleMessage
}).make({
  init: () => null,
  update: {
    ClickedSave: ($) =>
      $.send(toastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: "saved",
          title: "Saved",
          description: "Repeated clicks update this toast instead of stacking another.",
          type: "success"
        }
      })
  },
  view: (h) => Button(h, { onPress: ParticleMessage.ClickedSave(), variant: "outline" }).children("One Success Toast")
})
