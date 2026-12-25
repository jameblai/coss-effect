import {
  contextMenuDefaults,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuSeparator,
  ContextMenuTrigger
} from "#ui/context-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ContextMenu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {}
})

const file = [
  { value: "rename", label: "Rename" },
  { value: "duplicate", label: "Duplicate" }
]

const share = [
  { value: "send-copy", label: "Send copy" },
  { value: "export", label: "Export" }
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
      props: { ...contextMenuDefaults, items: [...file, ...share], open: model.open },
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
            ContextMenuGroup(h, contextMenu, { group: "file" }).children(
              ContextMenuGroupLabel(h, contextMenu, { group: "file" }).children("File"),
              file.map(({ label, value }) => ContextMenuItem(h, contextMenu, { value }).children(label))
            ),
            ContextMenuSeparator(h, contextMenu),
            ContextMenuGroup(h, contextMenu, { group: "share" }).children(
              ContextMenuGroupLabel(h, contextMenu, { group: "share" }).children("Share"),
              share.map(({ label, value }) => ContextMenuItem(h, contextMenu, { value }).children(label))
            )
          )
        )
    })
})
