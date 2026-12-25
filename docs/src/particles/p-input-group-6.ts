import { InputGroup, InputGroupAddon, InputGroupText } from "#ui/input-group"
import { NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NumberField } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedAmount: { amount: Schema.NullOr(Schema.Number) }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ amount: Schema.NullOr(Schema.Number) }),
  message: ParticleMessage
}).make({
  init: () => ({ amount: 10 }),
  update: {
    UpdatedAmount: ($, { amount }) => $.evolve({ amount })
  },
  view: (h, model) =>
    InputGroup(h).children(
      NumberField(h, {
        props: { value: model.amount },
        onEmit: {
          Updated: ({ value }) => ParticleMessage.UpdatedAmount({ amount: value }),
          Committed: () => undefined
        },
        view: (numberField) =>
          NumberFieldRoot(h, numberField).children(
            NumberFieldInput(h, numberField, { class: "text-left" }).attr("aria-label", "Enter the amount")
          )
      }),
      InputGroupAddon(h).children(InputGroupText(h).children("€")),
      InputGroupAddon(h, { align: "inline-end" }).children(InputGroupText(h).children("EUR"))
    )
})
