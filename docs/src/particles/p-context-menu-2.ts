import { contextMenuDefaults, ContextMenuLinkItem, ContextMenuPopup, ContextMenuTrigger } from "#ui/context-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ContextMenu } from "effect/ui/kit"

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
    ContextMenu(h, {
      props: { ...contextMenuDefaults, items: links, open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
        RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
        Picked: () => undefined,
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
            links.map(({ href, label, value }) => ContextMenuLinkItem(h, contextMenu, { href, value }).children(label))
          )
        )
    })
})
