// #region import
import {
  contextMenuDefaults,
  ContextMenuItem,
  ContextMenuLinkItem,
  ContextMenuPopup,
  ContextMenuSeparator,
  contextMenuSubDefaults,
  ContextMenuSubPopup,
  ContextMenuSubTrigger,
  ContextMenuTrigger
} from "#ui/context-menu"
import { ContextMenu, Menu } from "effect/ui/kit"
// #endregion
import { Icon } from "#lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import type { ContextMenuParts } from "effect/ui/kit"

const Message = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  RequestedOpenTools: {},
  RequestedCloseTools: {}
})

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean, toolsOpen: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false, toolsOpen: false }),
  // #region update
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    RequestedOpenTools: ($) => $.evolve({ toolsOpen: true }),
    RequestedCloseTools: ($) => $.evolve({ toolsOpen: false })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    ContextMenu(h, {
      props: {
        ...contextMenuDefaults,
        open: model.open,
        items: [
          { value: "back", label: "Back" },
          { value: "forward", label: "Forward" },
          { value: "documentation", label: "Documentation" },
          { value: "tools", label: "More tools" }
        ]
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenMenu(),
        RequestedClose: () => Message.RequestedCloseMenu(),
        Picked: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (contextMenu) =>
        h.div.children(
          ContextMenuTrigger(h, contextMenu, {
            class: "flex h-32 items-center justify-center rounded-lg border border-dashed"
          }).children("Right click here"),
          ContextMenuPopup(h, contextMenu).children(
            ContextMenuItem(h, contextMenu, { value: "back" }).children("Back"),
            ContextMenuItem(h, contextMenu, { value: "forward" }).children("Forward"),
            ContextMenuSeparator(h, contextMenu),
            ContextMenuLinkItem(h, contextMenu, { value: "documentation", href: "/docs" }).children("Documentation"),
            ContextMenuSeparator(h, contextMenu),
            Menu(h, {
              props: {
                ...contextMenuSubDefaults,
                open: model.toolsOpen,
                parentItem: "tools",
                items: [
                  { value: "inspect", label: "Inspect" },
                  { value: "source", label: "View source" }
                ]
              },
              onEmit: {
                RequestedOpen: () => Message.RequestedOpenTools(),
                RequestedClose: () => Message.RequestedCloseTools(),
                Picked: () => undefined,
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined
              },
              view: (submenu) =>
                h.div.children(
                  ContextMenuSubTrigger(h, contextMenu, submenu, { value: "tools" }).children("More tools"),
                  ContextMenuSubPopup(h, submenu).children(
                    ContextMenuItem(h, submenu, { value: "inspect" }).children("Inspect"),
                    ContextMenuItem(h, submenu, { value: "source" }).children("View source")
                  )
                )
            })
          )
        )
    })
  // #endregion
})

const PencilIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "pencil", [
    ["path", {
      d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
    }],
    ["path", { d: "m15 5 4 4" }]
  ])

export const inset = <Msg>(h: Html.H<Msg>, contextMenu: ContextMenuParts) =>
  // #region inset
  ContextMenuPopup(h, contextMenu).children(
    ContextMenuItem(h, contextMenu, { value: "edit" }).children(PencilIcon(h), "Edit"),
    ContextMenuItem(h, contextMenu, { value: "properties", inset: true }).children("Properties")
  )
// #endregion

export const link = <Msg>(h: Html.H<Msg>, contextMenu: ContextMenuParts) =>
  // #region link
  ContextMenuLinkItem(h, contextMenu, { value: "docs", href: "/docs" }).children("Docs")
// #endregion
