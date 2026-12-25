import { Button } from "#ui/button"
import { MenuCheckboxItem, menuDefaults, MenuPopup, MenuTrigger } from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  ToggledSetting: { setting: Schema.String }
})

const settings = [
  { value: "auto-save", label: "Auto save" },
  { value: "notifications", label: "Notifications" },
  { value: "dark-mode", label: "Dark mode" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, enabled: Schema.Array(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, enabled: ["auto-save", "dark-mode"] }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    ToggledSetting: ($, { setting }) =>
      $.evolve({
        enabled: $.model.enabled.includes(setting)
          ? $.model.enabled.filter((value) => value !== setting)
          : [...$.model.enabled, setting]
      })
  },
  view: (h, model) =>
    Menu(h, {
      props: {
        ...menuDefaults,
        items: settings.map((setting) => ({ ...setting, checked: model.enabled.includes(setting.value) })),
        open: model.open
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
        RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
        Picked: ({ value }) => ParticleMessage.ToggledSetting({ setting: value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div.children(
          Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
          MenuPopup(h, menu).children(
            settings.map(({ label, value }) => MenuCheckboxItem(h, menu, { value, variant: "switch" }).children(label))
          )
        )
    })
})
