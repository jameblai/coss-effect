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

const ParticleMessage = UiSchema.TaggedEnum({ UpdatedAmount: { amount: Schema.NullOr(Schema.Number) } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ amount: Schema.NullOr(Schema.Number) }),
  message: ParticleMessage
}).make({
  init: () => ({ amount: 0 }),
  update: {
    UpdatedAmount: ($, { amount }) => $.evolve({ amount })
  },
  view: (h, model) =>
    NumberField(h, {
      props: { value: model.amount, format: { style: "currency", currency: "USD" }, locale: "en-US" },
      onEmit: {
        Updated: ({ value }) => ParticleMessage.UpdatedAmount({ amount: value }),
        Committed: () => undefined
      },
      view: (numberField) =>
        NumberFieldRoot(h, numberField).children(
          NumberFieldGroup(h, numberField).children(
            NumberFieldDecrement(h, numberField),
            NumberFieldInput(h, numberField).attr("aria-label", "Amount in USD"),
            NumberFieldIncrement(h, numberField)
          )
        )
    })
})
