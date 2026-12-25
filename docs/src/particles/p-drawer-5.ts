import { Button } from "#ui/button"
import { drawerDefaults, DrawerHeader, DrawerPanel, DrawerPopup, DrawerTitle, DrawerTrigger } from "#ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"

const Position = Schema.Literals(["right", "left", "top", "bottom"])

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenDrawer: { position: Position },
  RequestedCloseDrawer: {}
})

const drawers = [
  { position: "right", label: "Right" },
  { position: "left", label: "Left" },
  { position: "top", label: "Top" },
  { position: "bottom", label: "Bottom" }
] as const

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.NullOr(Position) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: null }),
  update: {
    RequestedOpenDrawer: ($, { position }) => $.evolve({ open: position }),
    RequestedCloseDrawer: ($) => $.evolve({ open: null })
  },
  view: (h, model) =>
    h.div.class("flex flex-wrap gap-2").children(
      drawers.map(({ label, position }) =>
        Drawer(h, {
          key: position,
          props: { ...drawerDefaults(position), open: model.open === position },
          onEmit: {
            RequestedOpen: () => ParticleMessage.RequestedOpenDrawer({ position }),
            RequestedClose: () => ParticleMessage.RequestedCloseDrawer(),
            Settled: () => undefined,
            Snapped: () => undefined
          },
          view: (drawer) =>
            h.div.children(
              Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children(label),
              DrawerPopup(h, drawer, { variant: "straight" })?.children(
                DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children(label)),
                DrawerPanel(h, drawer, {
                  children: [
                    h.p.class("text-muted-foreground text-sm").children(`Content from the ${position}.`)
                  ]
                })
              )
            )
        })
      )
    )
})
