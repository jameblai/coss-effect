import { Button } from "#ui/button"
import { FieldDescription, FieldError, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { selectDefaults, SelectItem, SelectLabel, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form, Select } from "effect/ui/kit"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenFramework: {},
  RequestedCloseFramework: {},
  PickedFramework: { framework: Schema.String },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { framework: Schema.String } }, ({ framework }) =>
  Effect.sync(() => {
    alert(`Framework: ${framework}`)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    open: Schema.Boolean,
    framework: Schema.NullOr(Schema.String),
    submitted: Schema.Boolean,
    loading: Schema.Boolean
  }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, framework: null, submitted: false, loading: false }),
  update: {
    RequestedOpenFramework: ($) => $.evolve({ open: true }),
    RequestedCloseFramework: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { framework }) => $.evolve({ framework }),
    SubmittedForm: ($) =>
      $.model.framework === null
        ? $.evolve({ submitted: true })
        : $.evolve({ submitted: true, loading: true }).run(Submit.make({ framework: $.model.framework })),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
          Field(h, {
            props: { described: true, invalid: model.submitted && model.framework === null },
            view: (field) =>
              Select(h, {
                props: {
                  ...selectDefaults,
                  open: model.open,
                  value: model.framework,
                  items: frameworks,
                  placeholder: "Select a framework",
                  required: true
                },
                onEmit: {
                  RequestedOpen: () => ParticleMessage.RequestedOpenFramework(),
                  RequestedClose: () => ParticleMessage.RequestedCloseFramework(),
                  Picked: ({ value }) => ParticleMessage.PickedFramework({ framework: String(value) }),
                  Settled: () => undefined
                },
                view: (select) =>
                  field.focusWithin(FieldRoot(h, field)).children(
                    SelectLabel(h, select).children("Framework"),
                    SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
                    SelectPopup(h, select).children(
                      frameworks.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                    ),
                    FieldDescription(h, field).children("Pick your favorite."),
                    FieldError(h, field)?.children("Please select a value.")
                  )
              })
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
})
