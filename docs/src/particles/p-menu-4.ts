import { Button } from "#ui/button"
import { menuDefaults, MenuPopup, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  PickedTheme: { theme: Schema.String }
})

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, theme: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, theme: "system" }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    PickedTheme: ($, { theme }) => $.evolve({ theme })
  },
  view: (h, model) =>
    Menu(h, {
      props: {
        ...menuDefaults,
        items: themes.map((theme) => ({ ...theme, checked: theme.value === model.theme })),
        open: model.open
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
        RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
        Picked: ({ value }) => ParticleMessage.PickedTheme({ theme: value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div.children(
          Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
          MenuPopup(h, menu).children(
            MenuRadioGroup(h, menu).children(
              themes.map(({ label, value }) => MenuRadioItem(h, menu, { value }).children(label))
            )
          )
        )
    })
})
