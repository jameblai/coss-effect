import { Button } from "#ui/button"
import { FieldError, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
  NumberFieldScrubArea
} from "#ui/number-field"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form, NumberField } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedQuantity: { quantity: Schema.NullOr(Schema.Number) },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { quantity: Schema.Number } }, ({ quantity }) =>
  Effect.sync(() => {
    alert(`Quantity: ${quantity}`)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    quantity: Schema.NullOr(Schema.Number),
    submitted: Schema.Boolean,
    loading: Schema.Boolean
  }),
  message: ParticleMessage
}).make({
  init: () => ({ quantity: 1, submitted: false, loading: false }),
  update: {
    UpdatedQuantity: ($, { quantity }) => $.evolve({ quantity }),
    SubmittedForm: ($) =>
      $.model.quantity === null
        ? $.evolve({ submitted: true })
        : $.evolve({ submitted: true, loading: true }).run(Submit.make({ quantity: $.model.quantity })),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
          Field(h, {
            props: { id: "p-number-field-10-quantity", invalid: model.submitted && model.quantity === null },
            view: (field) =>
              FieldRoot(h, field).children(
                NumberField(h, {
                  props: { value: model.quantity, min: 1, max: 100, required: true },
                  onEmit: {
                    Updated: ({ value }) => ParticleMessage.UpdatedQuantity({ quantity: value }),
                    Committed: () => undefined
                  },
                  view: (numberField) =>
                    NumberFieldRoot(h, numberField).children(
                      NumberFieldScrubArea(h, numberField, { label: "Quantity", for: "p-number-field-10-quantity" }),
                      NumberFieldGroup(h, numberField).children(
                        NumberFieldDecrement(h, numberField),
                        NumberFieldInput(h, numberField, { element: field.control(h.input) }),
                        NumberFieldIncrement(h, numberField)
                      )
                    )
                }),
                FieldError(h, field)?.children("Please enter a quantity.")
              )
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
})
