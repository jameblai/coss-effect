import { Button } from "#ui/button"
import { menuDefaults, MenuLinkItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {}
})

const links = [
  { value: "docs", label: "Docs", href: "/docs" },
  { value: "particles", label: "Particles", href: "/docs#primitives-and-particles" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Menu(h, {
      props: { ...menuDefaults, items: links, open: model.open },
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
            links.map(({ href, label, value }) => MenuLinkItem(h, menu, { href, value }).children(label))
          )
        )
    })
})
