import { Button } from "#ui/button"
import {
  DrawerClose,
  drawerDefaults,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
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
          Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open drawer"),
          DrawerPopup(h, drawer, { showBar: true })?.children(
            DrawerHeader(h, drawer, { class: "text-center" }).children(
              DrawerTitle(h, drawer).children("Notifications"),
              DrawerDescription(h, drawer).children("This is the description of the drawer.")
            ),
            DrawerFooter(h, drawer, { class: "justify-center sm:justify-center", variant: "bare" }).children(
              Button(h, { element: DrawerClose(h, drawer), variant: "outline" }).children("Close")
            )
          )
        )
    })
})
