import { FieldDescription, FieldItem, FieldLabel, FieldLegend, FieldRoot } from "#ui/field"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, RadioGroup } from "effect/ui/kit"

const plans = [
  { label: "Free", value: "free" },
  { label: "Pro", value: "pro" },
  { label: "Enterprise", value: "enterprise" }
]

const ParticleMessage = UiSchema.TaggedEnum({ PickedPlan: { plan: Schema.String } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ plan: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ plan: "free" }),
  update: {
    PickedPlan: ($, { plan }) => $.evolve({ plan })
  },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLegend(h, field, { class: "text-sm sm:text-sm" }).children("Choose Plan"),
          RadioGroup(h, {
            props: { value: model.plan, items: plans },
            onEmit: { Picked: ({ value }) => ParticleMessage.PickedPlan({ plan: value }) },
            view: (radioGroup) =>
              field.group(RadioGroupRoot(h, radioGroup)).children(
                plans.map(({ label, value }) =>
                  FieldItem(h).children(
                    FieldLabel(h, field).attr("for", undefined).children(
                      Radio(h, radioGroup, { value, element: field.member(h.button) }),
                      label
                    )
                  )
                )
              )
          }),
          FieldDescription(h, field).children("Select the plan that fits your needs.")
        )
    })
})
