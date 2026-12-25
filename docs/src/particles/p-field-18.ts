import { Button } from "#ui/button"
import { Checkbox } from "#ui/checkbox"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { selectDefaults, SelectItem, SelectLabel, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Effect, Option, Schema } from "effect"
import { Command, UiSchema, Validation } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, fieldValidationProps, Form, Select } from "effect/ui/kit"

const roles = [
  { label: "Developer", value: "developer" },
  { label: "Designer", value: "designer" },
  { label: "Product Manager", value: "manager" },
  { label: "Other", value: "other" }
]

const Profile = Validation.make({
  fullName: { required: "Please enter a valid name." },
  email: { required: "Please enter a valid email.", rules: [Validation.Rule.email("Please enter a valid email.")] },
  role: { value: Schema.NullOr(Schema.String) },
  newsletter: { value: Schema.Boolean }
})

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedFullName: { fullName: Schema.String },
  UpdatedEmail: { email: Schema.String },
  RequestedOpenRole: {},
  RequestedCloseRole: {},
  PickedRole: { role: Schema.String },
  ToggledNewsletter: { checked: Schema.Boolean },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { text: Schema.String } }, ({ text }) =>
  Effect.sync(() => {
    alert(text)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ form: Profile.State, roleOpen: Schema.Boolean, loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({
    form: Profile.init({ fullName: "", email: "", role: null, newsletter: false }),
    roleOpen: false,
    loading: false
  }),
  update: {
    UpdatedFullName: ($, { fullName }) => $.evolve({ form: Profile.change("fullName", fullName) }),
    UpdatedEmail: ($, { email }) => $.evolve({ form: Profile.change("email", email) }),
    RequestedOpenRole: ($) => $.evolve({ roleOpen: true }),
    RequestedCloseRole: ($) => $.evolve({ roleOpen: false }),
    PickedRole: ($, { role }) => $.evolve({ form: Profile.change("role", role) }),
    ToggledNewsletter: ($, { checked }) => $.evolve({ form: Profile.change("newsletter", checked) }),
    SubmittedForm: ($) => {
      const form = Profile.submit($.model.form)
      return Option.match(Profile.validate(form).value, {
        onNone: () => $.evolve({ form }),
        onSome: ({ email, fullName, newsletter, role }) =>
          $.evolve({ form, loading: true }).run(Submit.make({
            text: `Full name: ${fullName}\nEmail: ${email}\nRole: ${role ?? ""}\nNewsletter: ${newsletter}`
          }))
      })
    },
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) => {
    const { email, fullName, newsletter, role } = Profile.validate(model.form).fields
    return Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full flex-col gap-4" }).children(
          Field(h, {
            key: "fullName",
            props: fieldValidationProps(fullName),
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Full Name ", h.span.class("text-destructive").children("*")),
                Input(h, {
                  element: field.control(h.input),
                  props: { value: fullName.value },
                  onUpdate: ({ value }) => ParticleMessage.UpdatedFullName({ fullName: value })
                }).attrs({ placeholder: "John Doe", required: "" }),
                FieldError(h, field)?.children(fullName._tag === "Invalid" ? fullName.errors[0] : null)
              )
          }),
          Field(h, {
            key: "email",
            props: fieldValidationProps(email),
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Email ", h.span.class("text-destructive").children("*")),
                Input(h, {
                  element: field.control(h.input),
                  props: { value: email.value },
                  onUpdate: ({ value }) => ParticleMessage.UpdatedEmail({ email: value })
                }).attrs({ placeholder: "john@example.com", required: "", type: "email" }),
                FieldError(h, field)?.children(email._tag === "Invalid" ? email.errors[0] : null)
              )
          }),
          Field(h, {
            key: "role",
            props: { described: true },
            view: (field) =>
              Select(h, {
                props: {
                  ...selectDefaults,
                  open: model.roleOpen,
                  value: role.value,
                  items: roles,
                  placeholder: "Select your role"
                },
                onEmit: {
                  RequestedOpen: () => ParticleMessage.RequestedOpenRole(),
                  RequestedClose: () => ParticleMessage.RequestedCloseRole(),
                  Picked: ({ value }) => ParticleMessage.PickedRole({ role: String(value) }),
                  Settled: () => undefined
                },
                view: (select) =>
                  field.focusWithin(FieldRoot(h, field)).children(
                    SelectLabel(h, select).children("Role"),
                    SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
                    SelectPopup(h, select).children(
                      roles.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                    ),
                    FieldDescription(h, field).children("This is an optional field")
                  )
              })
          }),
          Field(h, {
            key: "newsletter",
            view: (field) =>
              FieldRoot(h, field).children(
                h.div.class("flex items-center gap-2").children(
                  Checkbox(h, {
                    element: field.control(h.button),
                    props: { checked: newsletter.value },
                    onToggle: ({ checked }) => ParticleMessage.ToggledNewsletter({ checked })
                  }),
                  FieldLabel(h, field, { class: "cursor-pointer" }).children("Subscribe to newsletter")
                )
              )
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
  }
})
