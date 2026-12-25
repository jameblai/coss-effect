import { Button } from "#ui/button"
import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { FieldItem, FieldLabel, FieldLegend, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CheckboxGroup, Field, Form } from "effect/ui/kit"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedFrameworks: { picked: Schema.Array(Schema.String) },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make(
  "Submit",
  { args: { picked: Schema.Array(Schema.String) } },
  ({ picked }) =>
    Effect.sync(() => {
      alert(`Selected: ${picked.join(", ") || "none"}`)
      return ParticleMessage.CompletedSubmit()
    }).pipe(Effect.delay("800 millis"))
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ picked: Schema.Array(Schema.String), loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ picked: ["next"], loading: false }),
  update: {
    UpdatedFrameworks: ($, { picked }) => $.evolve({ picked }),
    SubmittedForm: ($) => $.evolve({ loading: true }).run(Submit.make({ picked: $.model.picked })),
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
                CheckboxGroup(h, {
                  props: { value: model.picked },
                  onEmit: { Updated: ({ value }) => ParticleMessage.UpdatedFrameworks({ picked: value }) },
                  view: (checkboxGroup) =>
                    field.group(CheckboxGroupRoot(h, checkboxGroup)).children(
                      frameworks.map(({ label, value }) =>
                        FieldItem(h).children(
                          FieldLabel(h, field).attr("for", undefined).children(
                            Checkbox(h, { key: value, element: field.member(h.button), props: { value } }),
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
