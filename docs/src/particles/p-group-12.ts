import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Group } from "#ui/group"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenTooltip: {},
  RequestedCloseTooltip: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenTooltip: ($) => $.evolve({ open: true }),
    RequestedCloseTooltip: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Group(h, { class: "[--radius-lg:9999px] [--radius:9999rem]" }).attr("aria-label", "Message composer").children(
      Group(h).attr("aria-label", "Attachments").children(
        Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Attach file").children(
          Icon(h, "paperclip", [
            ["path", {
              d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"
            }]
          ])
        )
      ),
      Group(h).attr("aria-label", "Message input").children(
        InputGroup(h).children(
          InputGroupInput(h).attrs({ "aria-label": "Message", placeholder: "Send a message" }),
          Tooltip(h, {
            props: { ...tooltipDefaults, open: model.open },
            onEmit: {
              RequestedOpen: () => ParticleMessage.RequestedOpenTooltip(),
              RequestedClose: () => ParticleMessage.RequestedCloseTooltip()
            },
            view: (tooltip) =>
              InputGroupAddon(h, { align: "inline-end" }).children(
                Button(h, { element: TooltipTrigger(h, tooltip), size: "icon-xs", variant: "ghost" })
                  .attr("aria-label", "Voice Mode")
                  .children(
                    Icon(h, "mic", [
                      ["path", { d: "M12 19v3" }],
                      ["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2" }],
                      ["rect", { x: "9", y: "2", width: "6", height: "13", rx: "3" }]
                    ])
                  ),
                // The tooltip is drawn inside the group, whose round corners it would take.
                TooltipPopup(h, tooltip, { class: "[--radius:0.625rem]" }).children("Voice Mode")
              )
          })
        )
      )
    )
})
