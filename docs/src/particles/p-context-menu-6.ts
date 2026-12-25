import { Icon } from "#lib/icons"
import {
  contextMenuDefaults,
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuSeparator,
  ContextMenuShortcut,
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

const items = [
  { value: "edit", label: "Edit" },
  { value: "copy", label: "Copy" },
  { value: "share", label: "Share" },
  { value: "delete", label: "Delete" }
]

const PencilIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "pencil", [
    ["path", {
      d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
    }],
    ["path", { d: "m15 5 4 4" }]
  ])

const CopyIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "copy", [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
  ])

const ShareIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "share", [
    ["path", { d: "M12 2v13" }],
    ["path", { d: "m16 6-4-4-4 4" }],
    ["path", { d: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" }]
  ])

const TrashIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "trash", [
    ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
    ["path", { d: "M3 6h18" }],
    ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
  ])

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
      props: { ...contextMenuDefaults, items, open: model.open },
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
            ContextMenuItem(h, contextMenu, { value: "edit" }).children(
              PencilIcon(h),
              "Edit",
              ContextMenuShortcut(h).children("⌘E")
            ),
            ContextMenuItem(h, contextMenu, { value: "copy" }).children(
              CopyIcon(h),
              "Copy",
              ContextMenuShortcut(h).children("⌘C")
            ),
            ContextMenuItem(h, contextMenu, { value: "share" }).children(ShareIcon(h), "Share"),
            ContextMenuSeparator(h, contextMenu),
            ContextMenuItem(h, contextMenu, { value: "delete", variant: "destructive" }).children(
              TrashIcon(h),
              "Delete",
              ContextMenuShortcut(h).children("⌘⌫")
            )
          )
        )
    })
})
