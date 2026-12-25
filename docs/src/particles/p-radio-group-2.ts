import { Label } from "#ui/label"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite (disabled)", value: "vite", disabled: true },
  { label: "Astro", value: "astro" }
]

const ParticleMessage = UiSchema.TaggedEnum({ PickedFramework: { framework: Schema.String } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ framework: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ framework: "next" }),
  update: {
    PickedFramework: ($, { framework }) => $.evolve({ framework })
  },
  view: (h, model) =>
    RadioGroup(h, {
      props: { value: model.framework, items: frameworks },
      onEmit: { Picked: ({ value }) => ParticleMessage.PickedFramework({ framework: value }) },
      view: (radioGroup) =>
        RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
          frameworks.map(({ label, value }) => Label(h).children(Radio(h, radioGroup, { value }), label))
        )
    })
})
