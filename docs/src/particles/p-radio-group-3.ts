import { Label } from "#ui/label"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"

const plans = [
  { label: "Free", value: "free", description: "Basic features for personal use." },
  { label: "Pro", value: "pro", description: "Advanced tools for professionals." }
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
    RadioGroup(h, {
      props: { value: model.plan, items: plans },
      onEmit: { Picked: ({ value }) => ParticleMessage.PickedPlan({ plan: value }) },
      view: (radioGroup) =>
        RadioGroupRoot(h, radioGroup).attr("aria-label", "Subscription plan").children(
          plans.map(({ description, label, value }) =>
            h.div.class("flex items-start gap-2").children(
              Radio(h, radioGroup, { value }).attr("id", `p-radio-group-3-${value}`),
              h.div.class("flex flex-col gap-1").children(
                Label(h).attr("for", `p-radio-group-3-${value}`).children(label),
                h.p.class("text-muted-foreground text-xs").children(description)
              )
            )
          )
        )
    })
})
