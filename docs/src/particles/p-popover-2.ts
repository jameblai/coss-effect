import { XIcon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  PopoverClose,
  popoverDefaults,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger
} from "#ui/popover"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenNotifications: {},
  RequestedCloseNotifications: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenNotifications: ($) => $.evolve({ open: true }),
    RequestedCloseNotifications: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Popover(h, {
      props: { ...popoverDefaults, open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenNotifications(),
        RequestedClose: () => ParticleMessage.RequestedCloseNotifications(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.children(
          Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
          PopoverPopup(h, popover, { class: "w-80" })?.children(
            Button(h, {
              class: "absolute end-2 top-2",
              element: PopoverClose(h, popover),
              size: "icon",
              variant: "ghost"
            }).attr("aria-label", "Close").children(XIcon(h)),
            h.div.class("mb-2").children(
              PopoverTitle(h, popover, { class: "text-base" }).children("Notifications"),
              PopoverDescription(h, popover).children("You are all caught up. Good job!")
            ),
            Button(h, { element: PopoverClose(h, popover), variant: "outline" }).children("Close")
          )
        )
    })
})
