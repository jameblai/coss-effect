import { Button } from "#ui/button"
import { FieldItem, FieldLabel, FieldLegend, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form, RadioGroup } from "effect/ui/kit"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  PickedFramework: { framework: Schema.String },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make("Submit", { args: { framework: Schema.String } }, ({ framework }) =>
  Effect.sync(() => {
    alert(`Selected: ${framework}`)
    return ParticleMessage.CompletedSubmit()
  }).pipe(Effect.delay("800 millis")))

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ framework: Schema.String, loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ framework: "next", loading: false }),
  update: {
    PickedFramework: ($, { framework }) => $.evolve({ framework }),
    SubmittedForm: ($) => $.evolve({ loading: true }).run(Submit.make({ framework: $.model.framework })),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full max-w-[160px] flex-col gap-4" }).children(
          Field(h, {
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLegend(h, field, { class: "text-sm sm:text-sm" }).children("Frameworks"),
                RadioGroup(h, {
                  props: { value: model.framework, items: frameworks },
                  onEmit: { Picked: ({ value }) => ParticleMessage.PickedFramework({ framework: value }) },
                  view: (radioGroup) =>
                    field.group(RadioGroupRoot(h, radioGroup)).children(
                      frameworks.map(({ label, value }) =>
                        FieldItem(h).children(
                          FieldLabel(h, field).attr("for", undefined).children(
                            Radio(h, radioGroup, { value, element: field.member(h.button) }),
                            label
                          )
                        )
                      )
                    )
                })
              )
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
})
