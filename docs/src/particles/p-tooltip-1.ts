import { Button } from "#ui/button"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenHint: {},
  RequestedCloseHint: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenHint: ($) => $.evolve({ open: true }),
    RequestedCloseHint: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Tooltip(h, {
      props: { ...tooltipDefaults, open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenHint(),
        RequestedClose: () => ParticleMessage.RequestedCloseHint()
      },
      view: (tooltip) =>
        h.div.children(
          Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me"),
          TooltipPopup(h, tooltip).children("Helpful hint")
        )
    })
})
