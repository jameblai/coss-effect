import {
  contextMenuDefaults,
  ContextMenuItem,
  ContextMenuPopup,
  contextMenuSubDefaults,
  ContextMenuSubPopup,
  ContextMenuSubTrigger,
  ContextMenuTrigger
} from "#ui/context-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ContextMenu, Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  RequestedOpenShare: {},
  RequestedCloseShare: {}
})

const actions = [
  { value: "cut", label: "Cut" },
  { value: "copy", label: "Copy" },
  { value: "paste", label: "Paste" }
]

const targets = [
  { value: "email-link", label: "Email link" },
  { value: "messages", label: "Messages" },
  { value: "notes", label: "Notes" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, shareOpen: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, shareOpen: false }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    RequestedOpenShare: ($) => $.evolve({ shareOpen: true }),
    RequestedCloseShare: ($) => $.evolve({ shareOpen: false })
  },
  view: (h, model) =>
    ContextMenu(h, {
      props: { ...contextMenuDefaults, items: [...actions, { value: "share", label: "Share" }], open: model.open },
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
            actions.map(({ label, value }) => ContextMenuItem(h, contextMenu, { value }).children(label)),
            Menu(h, {
              props: { ...contextMenuSubDefaults, items: targets, open: model.shareOpen, parentItem: "share" },
              onEmit: {
                RequestedOpen: () => ParticleMessage.RequestedOpenShare(),
                RequestedClose: () => ParticleMessage.RequestedCloseShare(),
                Picked: () => undefined,
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined
              },
              view: (submenu) =>
                h.div.children(
                  ContextMenuSubTrigger(h, contextMenu, submenu, { value: "share" }).children("Share"),
                  ContextMenuSubPopup(h, submenu).children(
                    targets.map(({ label, value }) => ContextMenuItem(h, submenu, { value }).children(label))
                  )
                )
            })
          )
        )
    })
})
