import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
  NumberFieldScrubArea
} from "#ui/number-field"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NumberField } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedTens: { value: Schema.NullOr(Schema.Number) },
  UpdatedTenths: { value: Schema.NullOr(Schema.Number) }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ tens: Schema.NullOr(Schema.Number), tenths: Schema.NullOr(Schema.Number) }),
  message: ParticleMessage
}).make({
  init: () => ({ tens: 0, tenths: 0 }),
  update: {
    UpdatedTens: ($, { value }) => $.evolve({ tens: value }),
    UpdatedTenths: ($, { value }) => $.evolve({ tenths: value })
  },
  view: (h, model) =>
    h.div.class("flex flex-col gap-6").children(
      NumberField(h, {
        key: "tens",
        props: { value: model.tens, step: 10 },
        onEmit: {
          Updated: ({ value }) => ParticleMessage.UpdatedTens({ value }),
          Committed: () => undefined
        },
        view: (numberField) =>
          NumberFieldRoot(h, numberField).children(
            NumberFieldScrubArea(h, numberField, { label: "Step 10", for: "p-number-field-9-tens" }),
            NumberFieldGroup(h, numberField).children(
              NumberFieldDecrement(h, numberField),
              NumberFieldInput(h, numberField, { element: h.input.id("p-number-field-9-tens") }),
              NumberFieldIncrement(h, numberField)
            )
          )
      }),
      NumberField(h, {
        key: "tenths",
        props: { value: model.tenths, step: 0.1 },
        onEmit: {
          Updated: ({ value }) => ParticleMessage.UpdatedTenths({ value }),
          Committed: () => undefined
        },
        view: (numberField) =>
          NumberFieldRoot(h, numberField).children(
            NumberFieldScrubArea(h, numberField, { label: "Step 0.1", for: "p-number-field-9-tenths" }),
            NumberFieldGroup(h, numberField).children(
              NumberFieldDecrement(h, numberField),
              NumberFieldInput(h, numberField, { element: h.input.id("p-number-field-9-tenths") }),
              NumberFieldIncrement(h, numberField)
            )
          )
      })
    )
})
