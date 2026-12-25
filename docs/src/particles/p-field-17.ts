import { FieldDescription, FieldRoot } from "#ui/field"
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
import { Field, NumberField } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({ UpdatedQuantity: { quantity: Schema.NullOr(Schema.Number) } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ quantity: Schema.NullOr(Schema.Number) }),
  message: ParticleMessage
}).make({
  init: () => ({ quantity: 1 }),
  update: {
    UpdatedQuantity: ($, { quantity }) => $.evolve({ quantity })
  },
  view: (h, model) =>
    Field(h, {
      props: { id: "p-field-17-quantity", described: true },
      view: (field) =>
        FieldRoot(h, field).children(
          NumberField(h, {
            props: { value: model.quantity, min: 1, max: 100 },
            onEmit: {
              Updated: ({ value }) => ParticleMessage.UpdatedQuantity({ quantity: value }),
              Committed: () => undefined
            },
            view: (numberField) =>
              NumberFieldRoot(h, numberField).children(
                NumberFieldScrubArea(h, numberField, { label: "Quantity", for: "p-field-17-quantity" }),
                NumberFieldGroup(h, numberField).children(
                  NumberFieldDecrement(h, numberField),
                  NumberFieldInput(h, numberField, { element: field.control(h.input) }),
                  NumberFieldIncrement(h, numberField)
                )
              )
          }),
          FieldDescription(h, field).children("Choose a value between 1 and 100.")
        )
    })
})
