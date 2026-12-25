import { Button } from "#ui/button"
import {
  drawerDefaults,
  DrawerDescription,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger
} from "#ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer, DrawerSnapPoint } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenDrawer: {},
  RequestedCloseDrawer: {},
  SnappedDrawer: { snapPoint: DrawerSnapPoint }
})

const snapPoints = ["300px", 1] as const

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, snapPoint: DrawerSnapPoint }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, snapPoint: snapPoints[0] }),
  update: {
    RequestedOpenDrawer: ($) => $.evolve({ open: true, snapPoint: snapPoints[0] }),
    RequestedCloseDrawer: ($) => $.evolve({ open: false }),
    SnappedDrawer: ($, { snapPoint }) => $.evolve({ snapPoint })
  },
  view: (h, model) =>
    Drawer(h, {
      props: {
        ...drawerDefaults(),
        open: model.open,
        snapPoint: model.snapPoint,
        snapPoints,
        snapToSequentialPoints: true
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenDrawer(),
        RequestedClose: () => ParticleMessage.RequestedCloseDrawer(),
        Settled: () => undefined,
        Snapped: ({ snapPoint }) => ParticleMessage.SnappedDrawer({ snapPoint })
      },
      view: (drawer) =>
        h.div.children(
          Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("With snap points"),
          DrawerPopup(h, drawer, { showBar: true })?.children(
            DrawerHeader(h, drawer).children(
              DrawerTitle(h, drawer).children("Snap Points"),
              DrawerDescription(h, drawer).children(
                "Drag the drawer to snap between a compact peek and full-height view."
              )
            ),
            DrawerPanel(h, drawer, {
              children: [
                h.div.class("flex flex-col gap-2").children(
                  Array.from({ length: 48 }, () => h.div.class("h-12 shrink-0 rounded-xl border bg-muted"))
                )
              ]
            })
          )
        )
    })
})
