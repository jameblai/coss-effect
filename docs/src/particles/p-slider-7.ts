import { Slider } from "#ui/slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ MovedRange: { range: Schema.Array(Schema.Number) } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ range: Schema.Array(Schema.Number) }),
  message: ParticleMessage
}).make({
  init: () => ({ range: [25, 75] }),
  update: {
    MovedRange: ($, { range }) => $.evolve({ range })
  },
  view: (h, model) =>
    Slider(h, {
      getAriaLabel: (index) => index === 0 ? "Minimum value" : "Maximum value",
      props: { value: model.range },
      onEmit: {
        Moved: ({ value }) => typeof value === "number" ? undefined : ParticleMessage.MovedRange({ range: value })
      }
    })
})
