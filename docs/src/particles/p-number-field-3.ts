import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot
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
        NumberFieldRoot(h, numberField, { size: "lg" }).children(
          NumberFieldGroup(h, numberField).children(
            NumberFieldDecrement(h, numberField),
            NumberFieldInput(h, numberField).attr("aria-label", "Quantity"),
            NumberFieldIncrement(h, numberField)
          )
        )
    })
})
