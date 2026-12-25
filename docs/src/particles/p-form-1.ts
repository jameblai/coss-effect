import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { Effect, Option, Schema } from "effect"
import { Command, UiSchema, Validation } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, fieldValidationProps, Form } from "effect/ui/kit"

const Contact = Validation.make({
  email: { required: "Please enter a valid email.", rules: [Validation.Rule.email("Please enter a valid email.")] }
})

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedEmail: { email: Schema.String },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { email: Schema.String } }, ({ email }) =>
  Effect.sync(() => {
    alert(`Email: ${email}`)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ form: Contact.State, loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ form: Contact.init({ email: "" }), loading: false }),
  update: {
    UpdatedEmail: ($, { email }) => $.evolve({ form: Contact.change("email", email) }),
    SubmittedForm: ($) => {
      const form = Contact.submit($.model.form)
      return Option.match(Contact.validate(form).value, {
        onNone: () => $.evolve({ form }),
        onSome: ({ email }) => $.evolve({ form, loading: true }).run(Submit.make({ email }))
      })
    },
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) => {
    const { email } = Contact.validate(model.form).fields
    return Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
          Field(h, {
            props: fieldValidationProps(email),
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Email"),
                Input(h, {
                  element: field.control(h.input),
                  props: { value: email.value },
                  onUpdate: ({ value }) => ParticleMessage.UpdatedEmail({ email: value })
                }).attrs({ placeholder: "you@example.com", required: "", type: "email" }),
                FieldError(h, field)?.children(email._tag === "Invalid" ? email.errors[0] : null)
              )
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
  }
})
