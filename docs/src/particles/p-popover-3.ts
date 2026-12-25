import { Icon } from "#lib/icons"
import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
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
import { Avatar, Popover } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenPanel: { triggerId: Schema.NullOr(Schema.String) },
  RequestedClosePanel: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, triggerId: Schema.NullOr(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, triggerId: null }),
  update: {
    RequestedOpenPanel: ($, { triggerId }) => $.evolve({ open: true, triggerId }),
    RequestedClosePanel: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Popover(h, {
      props: { ...popoverDefaults, open: model.open, triggerId: model.triggerId },
      onEmit: {
        RequestedOpen: ({ triggerId }) => ParticleMessage.RequestedOpenPanel({ triggerId }),
        RequestedClose: () => ParticleMessage.RequestedClosePanel(),
        Settled: () => undefined
      },
      view: (popover) => {
        const profile = popover.triggerId === "p-popover-3-profile"
        return h.div.class("flex gap-2").children(
          Button(h, {
            element: PopoverTrigger(h, popover, { element: h.button.id("p-popover-3-notifications") }),
            size: "icon",
            variant: "outline"
          }).attr("aria-label", "Notifications").children(
            Icon(h, "bell", [
              ["path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }],
              ["path", {
                d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"
              }]
            ])
          ),
          Button(h, {
            element: PopoverTrigger(h, popover, { element: h.button.id("p-popover-3-profile") }),
            size: "icon",
            variant: "outline"
          }).attr("aria-label", "Profile").children(
            Icon(h, "user", [
              ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }],
              ["circle", { cx: "12", cy: "7", r: "4" }]
            ])
          ),
          PopoverPopup(h, popover, { element: h.div.attr("aria-label", profile ? "Profile" : "Notifications") })
            ?.children(
              profile
                ? h.div.class("w-48").children(
                  h.div.class("flex items-center gap-3").children(
                    Avatar(h, {
                      props: {
                        src: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
                      },
                      view: (avatar) =>
                        AvatarRoot(h, avatar).children(
                          AvatarImage(h, avatar, { alt: "Mark Andersson" }),
                          AvatarFallback(h, avatar)?.children("MA")
                        )
                    }),
                    h.div.class("min-w-0 flex-1").children(
                      h.h4.class("line-clamp-1 font-medium text-sm").children("Mark Andersson"),
                      h.div.class("flex items-center gap-3 text-muted-foreground text-xs").children("Product Designer")
                    )
                  ),
                  Button(h, {
                    class: "mt-3 w-full",
                    element: PopoverClose(h, popover),
                    size: "sm",
                    variant: "outline"
                  }).children("Log out")
                )
                : [
                  PopoverTitle(h, popover, { class: "text-base" }).children("Notifications"),
                  PopoverDescription(h, popover).children("You have no new notifications at this time.")
                ]
            )
        )
      }
    })
})
