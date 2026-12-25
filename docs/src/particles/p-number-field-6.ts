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

const ParticleMessage = UiSchema.TaggedEnum({ UpdatedQuantity: { quantity: Schema.NullOr(Schema.Number) } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ quantity: Schema.NullOr(Schema.Number) }),
  message: ParticleMessage
}).make({
  init: () => ({ quantity: 0 }),
  update: {
    UpdatedQuantity: ($, { quantity }) => $.evolve({ quantity })
  },
  view: (h, model) =>
    NumberField(h, {
      props: { value: model.quantity },
      onEmit: {
        Updated: ({ value }) => ParticleMessage.UpdatedQuantity({ quantity: value }),
        Committed: () => undefined
      },
      view: (numberField) =>
        NumberFieldRoot(h, numberField).children(
          NumberFieldScrubArea(h, numberField, { label: "Quantity", for: "p-number-field-6-quantity" }),
          NumberFieldGroup(h, numberField).children(
            NumberFieldDecrement(h, numberField),
            NumberFieldInput(h, numberField, { element: h.input.id("p-number-field-6-quantity") }),
            NumberFieldIncrement(h, numberField)
          )
        )
    })
})
