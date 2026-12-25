import { Button } from "#ui/button"
import { toastManager } from "#ui/toast"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ ClickedCreateEvent: {} })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ created: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ created: 0 }),
  update: {
    ClickedCreateEvent: ($) =>
      $.evolve({ created: $.model.created + 1 }).send(toastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: `event-${$.model.created}`,
          title: "Event has been created",
          description: "Monday, January 3rd at 6:00pm"
        }
      })
  },
  view: (h) =>
    Button(h, { onPress: ParticleMessage.ClickedCreateEvent(), variant: "outline" }).children("Default Toast")
})
