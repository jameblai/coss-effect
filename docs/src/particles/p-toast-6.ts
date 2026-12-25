import { Button } from "#ui/button"
import { toastManager } from "#ui/toast"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const texts = [
  "Short message.",
  "A bit longer message that spans two lines.",
  "This is a longer description that intentionally takes more vertical space to demonstrate stacking with varying heights.",
  "An even longer description that should span multiple lines so we can verify the clamped collapsed height and smooth expansion animation when hovering or focusing the viewport."
]

const ParticleMessage = UiSchema.TaggedEnum({ ClickedCreateToast: {} })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ created: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ created: 0 }),
  update: {
    ClickedCreateToast: ($) => {
      const { created } = $.model
      return $.evolve({ created: created + 1 }).send(toastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: `varying-${created}`,
          title: `Toast ${created + 1} created`,
          description: texts[created % texts.length]
        }
      })
    }
  },
  view: (h) =>
    Button(h, { onPress: ParticleMessage.ClickedCreateToast(), variant: "outline" }).children("With Varying Heights")
})
