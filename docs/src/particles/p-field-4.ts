import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { Schema } from "effect"
import { UiSchema, Validation } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, fieldValidationProps } from "effect/ui/kit"

const Contact = Validation.make({
  email: { rules: [Validation.Rule.email("Please enter a valid email address.")] }
})

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedEmail: { email: Schema.String },
  PressedEnter: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ form: Contact.State }),
  message: ParticleMessage
}).make({
  init: () => ({ form: Contact.init({ email: "" }) }),
  update: {
    UpdatedEmail: ($, { email }) => $.evolve({ form: Contact.change("email", email) }),
    PressedEnter: ($) => $.evolve({ form: Contact.submit })
  },
  view: (h, model) => {
    const { email } = Contact.validate(model.form).fields
    return Field(h, {
      props: fieldValidationProps(email),
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children("Email"),
          Input(h, {
            element: field.control(h.input),
            props: { value: email.value },
            onUpdate: ({ value }) => ParticleMessage.UpdatedEmail({ email: value })
          })
            .attrs({ placeholder: "Enter your email", type: "email" })
            .on("keydown", ({ key }) => key === "Enter" ? ParticleMessage.PressedEnter() : undefined),
          FieldError(h, field)?.children(email._tag === "Invalid" ? email.errors[0] : null)
        )
    })
  }
})
