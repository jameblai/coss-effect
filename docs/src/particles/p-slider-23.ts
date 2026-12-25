import { Button } from "#ui/button"
import { FieldDescription, FieldLegend, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Slider, SliderValue } from "#ui/slider"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  MovedVolume: { volume: Schema.Array(Schema.Number) },
  SubmittedForm: {},
  CompletedSubmit: {}
})

// Your request goes here.
const Submit = Command.make(
  "Submit",
  { args: { volume: Schema.Array(Schema.Number) } },
  ({ volume }) =>
    Effect.sync(() => {
      alert(`Volume: ${volume.join(", ")}`)
      return ParticleMessage.CompletedSubmit()
    }).pipe(Effect.delay("800 millis"))
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ volume: Schema.Array(Schema.Number), loading: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ volume: [25, 75], loading: false }),
  update: {
    MovedVolume: ($, { volume }) => $.evolve({ volume }),
    SubmittedForm: ($) => $.evolve({ loading: true }).run(Submit.make({ volume: $.model.volume })),
    CompletedSubmit: ($) => $.evolve({ loading: false })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: { Submitted: () => ParticleMessage.SubmittedForm() },
      view: (form) =>
        FormRoot(h, form, { class: "flex w-full flex-col gap-4" }).children(
          Field(h, {
            props: { described: true },
            view: (field) =>
              FieldRoot(h, field).children(
                Slider(h, {
                  element: field.group(h.div),
                  getAriaLabel: (index) => index === 0 ? "Minimum volume" : "Maximum volume",
                  input: () => field.member(h.input),
                  props: { value: model.volume },
                  onEmit: {
                    Moved: ({ value }) =>
                      typeof value === "number" ? undefined : ParticleMessage.MovedVolume({ volume: value })
                  },
                  children: (slider) => [
                    h.div.class("mb-2 flex items-center justify-between gap-1").children(
                      FieldLegend(h, field, { class: "font-semibold text-base/6 sm:text-base/6" }).children("Volume"),
                      SliderValue(h, slider)
                    )
                  ]
                }),
                FieldDescription(h, field).children("Choose a value between 0 and 100")
              )
          }),
          Button(h, { loading: model.loading, props: { type: "submit" } }).children("Submit")
        )
    })
})
