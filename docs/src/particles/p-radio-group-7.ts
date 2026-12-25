import { SegmentedControl, SegmentedControlItem } from "#ui/segmented-control"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"

const periods = [
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" }
]

const ParticleMessage = UiSchema.TaggedEnum({ PickedPeriod: { period: Schema.String } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ period: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ period: "monthly" }),
  update: {
    PickedPeriod: ($, { period }) => $.evolve({ period })
  },
  view: (h, model) =>
    RadioGroup(h, {
      props: { value: model.period, items: periods },
      onEmit: { Picked: ({ value }) => ParticleMessage.PickedPeriod({ period: value }) },
      view: (radioGroup) =>
        SegmentedControl(h, { element: radioGroup.root(h.div).attr("aria-label", "Billing period") }).children(
          periods.map(({ label, value }) =>
            SegmentedControlItem(h, {
              class: "grow",
              element: radioGroup.radio({ element: h.button, value }),
              size: "sm"
            }).children(label)
          )
        )
    })
})
