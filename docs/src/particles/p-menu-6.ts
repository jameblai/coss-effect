import { Button } from "#ui/button"
import { menuDefaults, MenuGroup, MenuGroupLabel, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {}
})

const account = [
  { value: "profile", label: "Profile" },
  { value: "billing", label: "Billing" }
]

const support = [
  { value: "docs", label: "Docs" },
  { value: "contact", label: "Contact" }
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
      props: { ...menuDefaults, items: [...account, ...support], open: model.open },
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
            MenuGroup(h, menu, { group: "account" }).children(
              MenuGroupLabel(h, menu, { group: "account" }).children("Account"),
              account.map(({ label, value }) => MenuItem(h, menu, { value }).children(label))
            ),
            MenuSeparator(h, menu),
            MenuGroup(h, menu, { group: "support" }).children(
              MenuGroupLabel(h, menu, { group: "support" }).children("Support"),
              support.map(({ label, value }) => MenuItem(h, menu, { value }).children(label))
            )
          )
        )
    })
})
