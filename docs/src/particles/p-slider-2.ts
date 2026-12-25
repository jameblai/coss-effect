import { FieldLabel, FieldRoot } from "#ui/field"
import { Slider, SliderValue } from "#ui/slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({ MovedOpacity: { opacity: Schema.Number } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ opacity: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ opacity: 50 }),
  update: {
    MovedOpacity: ($, { opacity }) => $.evolve({ opacity })
  },
  view: (h, model) =>
    Field(h, {
      view: (field) =>
        FieldRoot(h, field).children(Slider(h, {
          props: { value: model.opacity },
          onEmit: {
            Moved: ({ value }) =>
              typeof value === "number" ? ParticleMessage.MovedOpacity({ opacity: value }) : undefined
          },
          input: () => field.control(h.input),
          children: (slider) => [
            h.div.class("mb-2 flex items-center justify-between gap-1").children(
              FieldLabel(h, field, { class: "font-medium text-sm" }).children("Opacity"),
              SliderValue(h, slider)
            )
          ]
        }))
    })
})
