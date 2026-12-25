import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Textarea } from "#ui/textarea"
import { Effect, Option, Schema } from "effect"
import { Command, UiSchema, Validation } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, fieldValidationProps, Form } from "effect/ui/kit"

const Contact = Validation.make({ message: { required: "This field is required." } })

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedMessage: { message: Schema.String },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { message: Schema.String } }, ({ message }) =>
  Effect.sync(() => {
    alert(`Message: ${message}`)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ form: Contact.State, loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ form: Contact.init({ message: "" }), loading: false }),
  update: {
    UpdatedMessage: ($, { message }) => $.evolve({ form: Contact.change("message", message) }),
    SubmittedForm: ($) => {
      const form = Contact.submit($.model.form)
      return Option.match(Contact.validate(form).value, {
        onNone: () => $.evolve({ form }),
        onSome: ({ message }) => $.evolve({ form, loading: true }).run(Submit.make({ message }))
      })
    },
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) => {
    const { message } = Contact.validate(model.form).fields
    return Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
          Field(h, {
            props: fieldValidationProps(message),
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Message"),
                Textarea(h, {
                  element: field.control(h.textarea),
                  props: { value: message.value },
                  onUpdate: ({ value }) => ParticleMessage.UpdatedMessage({ message: value })
                }).attrs({ placeholder: "Type your message here", required: "" }),
                FieldError(h, field)?.children(message._tag === "Invalid" ? message.errors[0] : null)
              )
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
  }
})
