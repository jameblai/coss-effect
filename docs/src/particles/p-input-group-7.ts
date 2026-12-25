import { InfoIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenRequirements: {},
  RequestedCloseRequirements: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenRequirements: ($) => $.evolve({ open: true }),
    RequestedCloseRequirements: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    InputGroup(h).children(
      InputGroupInput(h).attrs({ "aria-label": "Password", placeholder: "Password", type: "password" }),
      Popover(h, {
        props: { ...popoverDefaults, open: model.open, side: "top" },
        onEmit: {
          RequestedOpen: () => ParticleMessage.RequestedOpenRequirements(),
          RequestedClose: () => ParticleMessage.RequestedCloseRequirements(),
          Settled: () => undefined
        },
        view: (popover) =>
          InputGroupAddon(h, { align: "inline-end" }).children(
            Button(h, {
              element: PopoverTrigger(h, popover, { openOnHover: true }),
              size: "icon-xs",
              variant: "ghost"
            })
              .attr("aria-label", "Password requirements")
              .children(InfoIcon(h)),
            PopoverPopup(h, popover, {
              element: h.div.attr("aria-label", "Password requirements"),
              tooltipStyle: true
            })?.children("Min. 8 characters")
          )
      })
    )
})
