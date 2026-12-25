import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { anchoredToastManager } from "#ui/toast"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  ClickedSave: {},
  RequestedOpenTooltip: {},
  RequestedCloseTooltip: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ tooltipOpen: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ tooltipOpen: false }),
  update: {
    ClickedSave: ($) =>
      $.send(anchoredToastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: "draft-saved",
          title: "Draft saved",
          timeout: 2000,
          data: { tooltipStyle: true },
          positionerProps: { anchor: "p-toast-12-save", sideOffset: 6 }
        }
      }),
    RequestedOpenTooltip: ($) => $.evolve({ tooltipOpen: true }),
    RequestedCloseTooltip: ($) => $.evolve({ tooltipOpen: false })
  },
  view: (h, model) =>
    Tooltip(h, {
      props: { ...tooltipDefaults, delay: 0, open: model.tooltipOpen },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenTooltip(),
        RequestedClose: () => ParticleMessage.RequestedCloseTooltip()
      },
      view: (tooltip) =>
        h.div.children(
          Button(h, {
            element: TooltipTrigger(h, tooltip, { element: h.button.id("p-toast-12-save") }),
            onPress: ParticleMessage.ClickedSave(),
            size: "icon",
            variant: "outline"
          })
            .attr("aria-label", "Save")
            .children(
              Icon(h, "save", [
                ["path", {
                  d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"
                }],
                ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" }],
                ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7" }]
              ])
            ),
          TooltipPopup(h, tooltip).children(h.p.children("Save"))
        )
    })
})
