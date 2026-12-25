import { Button } from "#ui/button"
import { menuDefaults, MenuItem, MenuPopup, menuSubDefaults, MenuSubPopup, MenuSubTrigger, MenuTrigger } from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  RequestedOpenSubmenu: {},
  RequestedCloseSubmenu: {}
})

const items = [
  { value: "one", label: "Item one" },
  { value: "more", label: "More" },
  { value: "two", label: "Item two" }
]

const subItems = [
  { value: "a", label: "Sub item A" },
  { value: "b", label: "Sub item B" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, submenuOpen: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, submenuOpen: false }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    RequestedOpenSubmenu: ($) => $.evolve({ submenuOpen: true }),
    RequestedCloseSubmenu: ($) => $.evolve({ submenuOpen: false })
  },
  view: (h, model) =>
    Menu(h, {
      props: { ...menuDefaults, items, open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
        RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
        Picked: () => undefined,
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div.children(
          Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
          MenuPopup(h, menu).children(
            MenuItem(h, menu, { value: "one" }).children("Item one"),
            Menu(h, {
              props: { ...menuSubDefaults, items: subItems, open: model.submenuOpen, parentItem: "more" },
              onEmit: {
                RequestedOpen: () => ParticleMessage.RequestedOpenSubmenu(),
                RequestedClose: () => ParticleMessage.RequestedCloseSubmenu(),
                Picked: () => undefined,
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined
              },
              view: (submenu) =>
                h.div.children(
                  MenuSubTrigger(h, menu, submenu, { value: "more" }).children("More"),
                  MenuSubPopup(h, submenu).children(
                    subItems.map(({ label, value }) => MenuItem(h, submenu, { value }).children(label))
                  )
                )
            }),
            MenuItem(h, menu, { value: "two" }).children("Item two")
          )
        )
    })
})
