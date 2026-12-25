import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Slider } from "#ui/slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({ MovedSlider: { value: Schema.Number } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ value: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ value: 50 }),
  update: {
    MovedSlider: ($, { value }) => $.evolve({ value })
  },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        FieldRoot(h, field, { class: "items-stretch gap-3" }).children(
          FieldLabel(h, field).children("Country"),
          Slider(h, {
            props: { value: model.value },
            onEmit: {
              Moved: ({ value }) => typeof value === "number" ? ParticleMessage.MovedSlider({ value }) : undefined
            },
            input: () => field.control(h.input)
          }),
          FieldDescription(h, field).children("This is an optional field")
        )
    })
})
