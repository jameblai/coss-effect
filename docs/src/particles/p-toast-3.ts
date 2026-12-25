import { Button } from "#ui/button"
import { toastManager } from "#ui/toast"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ ClickedProcess: {} })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ started: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ started: 0 }),
  update: {
    ClickedProcess: ($) =>
      $.evolve({ started: $.model.started + 1 }).send(toastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: `processing-${$.model.started}`,
          title: "Loading…",
          description: "Please wait while we process your request.",
          type: "loading"
        }
      })
  },
  view: (h) => Button(h, { onPress: ParticleMessage.ClickedProcess(), variant: "outline" }).children("Loading Toast")
})
