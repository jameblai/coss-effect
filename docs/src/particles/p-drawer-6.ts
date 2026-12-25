import { Button } from "#ui/button"
import {
  DrawerClose,
  drawerDefaults,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger
} from "#ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenDrawer: {},
  RequestedCloseDrawer: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenDrawer: ($) => $.evolve({ open: true }),
    RequestedCloseDrawer: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Drawer(h, {
      props: { ...drawerDefaults(), open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenDrawer(),
        RequestedClose: () => ParticleMessage.RequestedCloseDrawer(),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div.children(
          Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Scrollable content"),
          DrawerPopup(h, drawer, { showBar: true })?.children(
            DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Scrollable content")),
            DrawerPanel(h, drawer, {
              children: [
                h.div.class("flex flex-col gap-2").children(
                  Array.from({ length: 48 }, () => h.div.class("h-12 shrink-0 rounded-xl border bg-muted"))
                )
              ]
            }),
            DrawerFooter(h, drawer).children(
              Button(h, { element: DrawerClose(h, drawer), variant: "outline" }).children("Close")
            )
          )
        )
    })
})
