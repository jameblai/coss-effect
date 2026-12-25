import { Button } from "#ui/button"
import { drawerDefaults, DrawerHeader, DrawerPanel, DrawerPopup, DrawerTitle, DrawerTrigger } from "#ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenDrawer: {},
  RequestedCloseDrawer: {},
  ClickedMenuLink: {}
})

const links = [
  { label: "Home", href: "#" },
  { label: "Profile", href: "#" },
  { label: "Settings", href: "#" },
  { label: "Sign out", href: "#" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenDrawer: ($) => $.evolve({ open: true }),
    RequestedCloseDrawer: ($) => $.evolve({ open: false }),
    ClickedMenuLink: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Drawer(h, {
      props: { ...drawerDefaults("left"), open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenDrawer(),
        RequestedClose: () => ParticleMessage.RequestedCloseDrawer(),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div.children(
          Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open menu"),
          DrawerPopup(h, drawer, { showCloseButton: true, variant: "straight" })?.children(
            DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Menu")),
            DrawerPanel(h, drawer, {
              children: [
                h.nav.class("-mx-[calc(--spacing(3)-1px)] flex flex-col gap-0.5").children(
                  links.map(({ href, label }) =>
                    Button(h, {
                      class: "justify-start",
                      element: h.a.attr("href", href),
                      onPress: ParticleMessage.ClickedMenuLink(),
                      variant: "ghost"
                    }).children(label)
                  )
                )
              ]
            })
          )
        )
    })
})
