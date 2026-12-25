import { ContextMenuCheckboxItem, contextMenuDefaults, ContextMenuPopup, ContextMenuTrigger } from "#ui/context-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ContextMenu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  ToggledSetting: { setting: Schema.String }
})

const settings = [
  { value: "show-hidden-files", label: "Show hidden files" },
  { value: "compact-view", label: "Compact view" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, enabled: Schema.Array(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, enabled: ["show-hidden-files"] }),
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
    ContextMenu(h, {
      props: {
        ...contextMenuDefaults,
        items: settings.map((setting) => ({ ...setting, checked: model.enabled.includes(setting.value) })),
        open: model.open
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
        RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
        Picked: ({ value }) => ParticleMessage.ToggledSetting({ setting: value }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (contextMenu) =>
        h.div.children(
          ContextMenuTrigger(h, contextMenu, {
            class:
              "flex h-32 w-full max-w-sm items-center justify-center rounded-lg border border-dashed text-muted-foreground text-sm"
          }).children("Right click here"),
          ContextMenuPopup(h, contextMenu).children(
            settings.map(({ label, value }) => ContextMenuCheckboxItem(h, contextMenu, { value }).children(label))
          )
        )
    })
})
