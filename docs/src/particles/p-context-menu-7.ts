import {
  contextMenuDefaults,
  ContextMenuPopup,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuTrigger
} from "#ui/context-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ContextMenu } from "effect/ui/kit"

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
    ContextMenu(h, {
      props: {
        ...contextMenuDefaults,
        items: themes.map((theme) => ({ ...theme, checked: theme.value === model.theme })),
        open: model.open
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
        RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
        Picked: ({ value }) => ParticleMessage.PickedTheme({ theme: value }),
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
            ContextMenuRadioGroup(h, contextMenu).children(
              themes.map(({ label, value }) => ContextMenuRadioItem(h, contextMenu, { value }).children(label))
            )
          )
        )
    })
})
