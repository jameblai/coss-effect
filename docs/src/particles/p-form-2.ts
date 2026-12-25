import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { Effect, Option, Schema } from "effect"
import { Command, UiSchema, Validation } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, fieldValidationProps, Form } from "effect/ui/kit"

const Age = Schema.FiniteFromString
const PositiveAge = Age.check(Schema.isGreaterThan(0))

const Person = Validation.make({
  name: { required: "Please enter a name." },
  age: {
    required: "Please enter a number.",
    rules: [
      Validation.Rule.fromSchema(Age, "Please enter a number."),
      Validation.Rule.fromSchema(PositiveAge, "Number must be positive.")
    ]
  }
})

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedName: { name: Schema.String },
  UpdatedAge: { age: Schema.String },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make(
  "Submit",
  { args: { name: Schema.String, age: Schema.String } },
  ({ age, name }) =>
    Effect.sync(() => {
      alert(`Name: ${name}\nAge: ${age}`)
      return ParticleMessage.CompletedSubmit()
    }).pipe(Effect.delay("800 millis"))
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ form: Person.State, loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ form: Person.init({ name: "", age: "" }), loading: false }),
  update: {
    UpdatedName: ($, { name }) => $.evolve({ form: Person.change("name", name) }),
    UpdatedAge: ($, { age }) => $.evolve({ form: Person.change("age", age) }),
    SubmittedForm: ($) => {
      const form = Person.submit($.model.form)
      return Option.match(Person.validate(form).value, {
        onNone: () => $.evolve({ form }),
        onSome: (person) => $.evolve({ form, loading: true }).run(Submit.make(person))
      })
    },
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) => {
    const { age, name } = Person.validate(model.form).fields
    return Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
          Field(h, {
            key: "name",
            props: fieldValidationProps(name),
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Name"),
                Input(h, {
                  element: field.control(h.input),
                  props: { value: name.value },
                  onUpdate: ({ value }) => ParticleMessage.UpdatedName({ name: value })
                }).attr("placeholder", "Enter name"),
                FieldError(h, field)?.children(name._tag === "Invalid" ? name.errors[0] : null)
              )
          }),
          Field(h, {
            key: "age",
            props: fieldValidationProps(age),
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Age"),
                Input(h, {
                  element: field.control(h.input),
                  props: { value: age.value },
                  onUpdate: ({ value }) => ParticleMessage.UpdatedAge({ age: value })
                }).attr("placeholder", "Enter age"),
                FieldError(h, field)?.children(age._tag === "Invalid" ? age.errors[0] : null)
              )
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
  }
})
