// #region import
import {
  MenuCheckboxItem,
  menuDefaults,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  menuSubDefaults,
  MenuSubPopup,
  MenuSubTrigger,
  MenuTrigger
} from "#ui/menu"
import { Menu } from "effect/ui/kit"
// #endregion
import { Icon } from "#lib/icons"
import type { MenuParts } from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  RequestedOpenPlaylists: {},
  RequestedClosePlaylists: {},
  PickedItem: { value: Schema.String, checked: Schema.optional(Schema.Boolean) }
})

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({
    open: Schema.Boolean,
    playlistsOpen: Schema.Boolean,
    shuffle: Schema.Boolean,
    repeat: Schema.Boolean,
    autoSave: Schema.Boolean,
    sort: Schema.String
  }),
  message: Message
}).make({
  init: () => ({
    open: false,
    playlistsOpen: false,
    shuffle: false,
    repeat: false,
    autoSave: false,
    sort: "artist"
  }),
  // #region update
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    RequestedOpenPlaylists: ($) => $.evolve({ playlistsOpen: true }),
    RequestedClosePlaylists: ($) => $.evolve({ playlistsOpen: false }),
    PickedItem: ($, { checked, value }) => {
      switch (value) {
        case "shuffle":
          return $.evolve({ shuffle: checked === true })
        case "repeat":
          return $.evolve({ repeat: checked === true })
        case "auto-save":
          return $.evolve({ autoSave: checked === true })
        case "artist":
        case "album":
        case "title":
          return $.evolve({ sort: value })
        default:
          return $.model
      }
    }
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Menu(h, {
      props: {
        ...menuDefaults,
        align: "start",
        open: model.open,
        items: [
          { value: "profile", label: "Profile" },
          { value: "play", label: "Play" },
          { value: "pause", label: "Pause" },
          { value: "shuffle", label: "Shuffle", checked: model.shuffle },
          { value: "repeat", label: "Repeat", checked: model.repeat },
          { value: "auto-save", label: "Auto save", checked: model.autoSave },
          { value: "artist", label: "Artist", checked: model.sort === "artist" },
          { value: "album", label: "Album", checked: model.sort === "album" },
          { value: "title", label: "Title", checked: model.sort === "title" },
          { value: "playlists", label: "Add to playlist" }
        ]
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenMenu(),
        RequestedClose: () => Message.RequestedCloseMenu(),
        Picked: ({ checked, value }) => Message.PickedItem({ checked, value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu).children("Open"),
          MenuPopup(h, menu).children(
            MenuItem(h, menu, { value: "profile" }).children("Profile"),
            MenuSeparator(h, menu),
            MenuGroup(h, menu, { group: "playback" }).children(
              MenuGroupLabel(h, menu, { group: "playback" }).children("Playback"),
              MenuItem(h, menu, { value: "play" }).children("Play"),
              MenuItem(h, menu, { value: "pause" }).children("Pause")
            ),
            MenuSeparator(h, menu),
            MenuCheckboxItem(h, menu, { value: "shuffle" }).children("Shuffle"),
            MenuCheckboxItem(h, menu, { value: "repeat" }).children("Repeat"),
            MenuCheckboxItem(h, menu, { value: "auto-save", variant: "switch" }).children("Auto save"),
            MenuSeparator(h, menu),
            MenuGroup(h, menu, { group: "sort" }).children(
              MenuGroupLabel(h, menu, { group: "sort" }).children("Sort by"),
              MenuRadioGroup(h, menu).children(
                MenuRadioItem(h, menu, { value: "artist" }).children("Artist"),
                MenuRadioItem(h, menu, { value: "album" }).children("Album"),
                MenuRadioItem(h, menu, { value: "title" }).children("Title")
              )
            ),
            MenuSeparator(h, menu),
            Menu(h, {
              props: {
                ...menuSubDefaults,
                open: model.playlistsOpen,
                parentItem: "playlists",
                items: [
                  { value: "jazz", label: "Jazz" },
                  { value: "rock", label: "Rock" }
                ]
              },
              onEmit: {
                RequestedOpen: () => Message.RequestedOpenPlaylists(),
                RequestedClose: () => Message.RequestedClosePlaylists(),
                Picked: ({ checked, value }) => Message.PickedItem({ checked, value }),
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined
              },
              view: (submenu) =>
                h.div.children(
                  MenuSubTrigger(h, menu, submenu, { value: "playlists" }).children("Add to playlist"),
                  MenuSubPopup(h, submenu).children(
                    MenuItem(h, submenu, { value: "jazz" }).children("Jazz"),
                    MenuItem(h, submenu, { value: "rock" }).children("Rock")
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

const TrashIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "trash", [
    ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
    ["path", { d: "M3 6h18" }],
    ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
  ])

export const inset = <Msg>(h: Html.H<Msg>, menu: MenuParts) =>
  // #region inset
  MenuPopup(h, menu).children(
    MenuItem(h, menu, { value: "edit" }).children(PencilIcon(h), "Edit"),
    MenuItem(h, menu, { value: "delete" }).children(TrashIcon(h), "Delete"),
    // Aligns with the items above, which have an icon
    MenuItem(h, menu, { value: "profile", inset: true }).children("Profile")
  )
// #endregion

export const link = <Msg>(h: Html.H<Msg>, menu: MenuParts) =>
  // #region link
  MenuLinkItem(h, menu, { value: "docs", href: "/docs" }).children("Docs")
// #endregion
