import { ChevronDownIcon, Icon } from "#lib/icons"
import { Badge } from "#ui/badge"
import { Button } from "#ui/button"
import { Group, GroupSeparator } from "#ui/group"
import { popoverDefaults, PopoverDescription, PopoverPopup, PopoverTitle, PopoverTrigger } from "#ui/popover"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenForks: {},
  RequestedCloseForks: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenForks: ($) => $.evolve({ open: true }),
    RequestedCloseForks: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Popover(h, {
      props: { ...popoverDefaults, align: "end", open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenForks(),
        RequestedClose: () => ParticleMessage.RequestedCloseForks(),
        Settled: () => undefined
      },
      view: (popover) =>
        Group(h).attr("aria-label", "Repository actions").children(
          Button(h, { variant: "outline" }).children(
            Icon(h, "git-fork", [
              ["circle", { cx: "12", cy: "18", r: "3" }],
              ["circle", { cx: "6", cy: "6", r: "3" }],
              ["circle", { cx: "18", cy: "6", r: "3" }],
              ["path", { d: "M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" }],
              ["path", { d: "M12 12v3" }]
            ]),
            "Fork",
            Badge(h, { variant: "secondary" }).children("48")
          ),
          GroupSeparator(h),
          Button(h, { element: PopoverTrigger(h, popover), size: "icon", variant: "outline" })
            .attr("aria-label", "Existing forks")
            .children(ChevronDownIcon(h)),
          PopoverPopup(h, popover, { class: "w-64" })?.children(
            PopoverTitle(h, popover, { class: "text-base" }).children("Existing forks"),
            PopoverDescription(h, popover).children("You don't have any forks of this repository.")
          )
        )
    })
})
