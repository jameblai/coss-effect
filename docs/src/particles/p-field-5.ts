import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { Schema } from "effect"
import { UiSchema, Validation } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, fieldValidationProps } from "effect/ui/kit"

const Contact = Validation.make({
  email: { required: "Please enter your email.", rules: [Validation.Rule.email("Please enter a valid email address.")] }
}, { mode: "onBlur" })

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedEmail: { email: Schema.String },
  CommittedEmail: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ form: Contact.State }),
  message: ParticleMessage
}).make({
  init: () => ({ form: Contact.init({ email: "" }) }),
  update: {
    UpdatedEmail: ($, { email }) => $.evolve({ form: Contact.change("email", email) }),
    CommittedEmail: ($) => $.evolve({ form: Contact.blur("email") })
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
            .attrs({ placeholder: "Enter your email", required: "", type: "email" })
            // Enter sends a `change`, and so does leaving the input.
            .on("change", ParticleMessage.CommittedEmail()),
          h.div.class("flex w-full flex-col gap-2").children(
            FieldError(h, field)?.children(email._tag === "Invalid" ? email.errors[0] : null),
            h.div.class("w-full rounded-md bg-muted p-2").children(
              h.pre
                .class("max-h-60 overflow-y-auto font-mono text-xs [scrollbar-width:none]")
                .children(JSON.stringify(email, null, 2))
            )
          )
        )
    })
  }
})
