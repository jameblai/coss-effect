import { Slider } from "#ui/slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ MovedValue: { value: Schema.Number } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ value: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ value: 50 }),
  update: {
    MovedValue: ($, { value }) => $.evolve({ value })
  },
  view: (h, model) =>
    Slider(h, {
      getAriaLabel: () => "Value",
      props: { value: model.value, orientation: "vertical" },
      onEmit: {
        Moved: ({ value }) => typeof value === "number" ? ParticleMessage.MovedValue({ value }) : undefined
      }
    })
})
