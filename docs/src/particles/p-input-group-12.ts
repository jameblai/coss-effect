import { InfoIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { Label } from "#ui/label"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenInformation: {},
  RequestedCloseInformation: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenInformation: ($) => $.evolve({ open: true }),
    RequestedCloseInformation: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    InputGroup(h).children(
      InputGroupInput(h).attrs({ id: "p-input-group-12-email", placeholder: "team@coss.com", type: "email" }),
      Popover(h, {
        props: { ...popoverDefaults, open: model.open, side: "top" },
        onEmit: {
          RequestedOpen: () => ParticleMessage.RequestedOpenInformation(),
          RequestedClose: () => ParticleMessage.RequestedCloseInformation(),
          Settled: () => undefined
        },
        view: (popover) =>
          InputGroupAddon(h, { align: "block-start" }).children(
            Label(h).attr("for", "p-input-group-12-email").children("Email"),
            Button(h, {
              class: "-m-1 ml-auto",
              element: PopoverTrigger(h, popover, { openOnHover: true }),
              size: "icon-xs",
              variant: "ghost"
            })
              .attr("aria-label", "Email information")
              .children(InfoIcon(h)),
            PopoverPopup(h, popover, {
              element: h.div.attr("aria-label", "Email information"),
              tooltipStyle: true
            })?.children("We'll use this to send you notifications")
          )
      })
    )
})
