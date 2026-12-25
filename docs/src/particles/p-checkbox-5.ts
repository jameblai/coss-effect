import { Button } from "#ui/button"
import { Checkbox } from "#ui/checkbox"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  ToggledTerms: { checked: Schema.Boolean },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { accepted: Schema.Boolean } }, ({ accepted }) =>
  Effect.sync(() => {
    alert(`Terms: ${accepted ? "yes" : "no"}`)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ accepted: Schema.Boolean, loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ accepted: true, loading: false }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ accepted: checked }),
    SubmittedForm: ($) => $.evolve({ loading: true }).run(Submit.make({ accepted: $.model.accepted })),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-auto flex-col gap-4" }).children(
          Field(h, {
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children(
                  Checkbox(h, {
                    element: field.control(h.button),
                    props: { checked: model.accepted },
                    onToggle: ({ checked }) => ParticleMessage.ToggledTerms({ checked })
                  }),
                  "Accept terms and conditions"
                )
              )
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
})
