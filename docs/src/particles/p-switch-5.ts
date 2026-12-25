import { Button } from "#ui/button"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Switch } from "#ui/switch"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  ToggledMarketing: { checked: Schema.Boolean },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { marketing: Schema.Boolean } }, ({ marketing }) =>
  Effect.sync(() => {
    alert(`Marketing emails: ${marketing ? "on" : "off"}`)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ marketing: Schema.Boolean, loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ marketing: true, loading: false }),
  update: {
    ToggledMarketing: ($, { checked }) => $.evolve({ marketing: checked }),
    SubmittedForm: ($) => $.evolve({ loading: true }).run(Submit.make({ marketing: $.model.marketing })),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex flex-col gap-4" }).children(
          Field(h, {
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children(
                  Switch(h, {
                    element: field.control(h.button),
                    props: { checked: model.marketing },
                    onToggle: ({ checked }) => ParticleMessage.ToggledMarketing({ checked })
                  }),
                  "Enable marketing emails"
                )
              )
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
})
