import { Checkbox } from "#ui/checkbox"
import { Label } from "#ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({ ToggledTerms: { checked: Schema.Boolean } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ accepted: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ accepted: true }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ accepted: checked })
  },
  view: (h, model) =>
    h.div.class("flex items-start gap-2").children(
      Checkbox(h, {
        props: { checked: model.accepted, id: "p-checkbox-3-terms" },
        onToggle: ({ checked }) => ParticleMessage.ToggledTerms({ checked })
      }),
      h.div.class("flex flex-col gap-1").children(
        Label(h).attr("for", "p-checkbox-3-terms").children("Accept terms and conditions"),
        h.p.class("text-muted-foreground text-xs").children(
          "By clicking this checkbox, you agree to the terms and conditions."
        )
      )
    )
})
