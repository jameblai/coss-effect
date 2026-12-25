import { Label } from "#ui/label"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"

const methods = [
  { label: "Email", value: "email", description: "Receive notifications via email." },
  { label: "SMS", value: "sms", description: "Receive notifications via text message." }
]

const ParticleMessage = UiSchema.TaggedEnum({ PickedMethod: { method: Schema.String } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ method: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ method: "email" }),
  update: {
    PickedMethod: ($, { method }) => $.evolve({ method })
  },
  view: (h, model) =>
    RadioGroup(h, {
      props: { value: model.method, items: methods },
      onEmit: { Picked: ({ value }) => ParticleMessage.PickedMethod({ method: value }) },
      view: (radioGroup) =>
        RadioGroupRoot(h, radioGroup).attr("aria-label", "Notification method").children(
          methods.map(({ description, label, value }) =>
            Label(h, {
              class:
                "flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50"
            }).children(
              Radio(h, radioGroup, { value }),
              h.div.class("flex flex-col gap-1").children(
                h.p.children(label),
                h.p.class("text-muted-foreground text-xs").children(description)
              )
            )
          )
        )
    })
})
