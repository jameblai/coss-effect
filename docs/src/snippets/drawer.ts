// #region import
import {
  DrawerClose,
  drawerDefaults,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerMenu,
  DrawerMenuCheckboxItem,
  DrawerMenuGroup,
  DrawerMenuGroupLabel,
  DrawerMenuItem,
  DrawerMenuRadioGroup,
  DrawerMenuRadioItem,
  DrawerMenuSeparator,
  DrawerMenuTrigger,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger
} from "#ui/drawer"
import { Drawer, RadioGroup } from "effect/ui/kit"
// #endregion
import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerSubmit,
  ComposerValue
} from "#ui/composer"
import type { DrawerParts } from "#ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ RequestedOpenDrawer: {}, RequestedCloseDrawer: {} })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  // #region update
  update: {
    RequestedOpenDrawer: ($) => $.evolve({ open: true }),
    RequestedCloseDrawer: ($) => $.evolve({ open: false })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Drawer(h, {
      props: { ...drawerDefaults(), open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenDrawer(),
        RequestedClose: () => Message.RequestedCloseDrawer(),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div.children(
          DrawerTrigger(h, drawer).children("Open"),
          DrawerPopup(h, drawer)?.children(
            DrawerHeader(h, drawer).children(
              DrawerTitle(h, drawer).children("Drawer Title"),
              DrawerDescription(h, drawer).children("Drawer Description")
            ),
            DrawerPanel(h, drawer, { children: ["Content"] }),
            DrawerFooter(h, drawer).children(DrawerClose(h, drawer).children("Close"))
          )
        )
    })
  // #endregion
})

export const positions = (open: boolean) => [
  // #region positions
  // Bottom drawer (default)
  { ...drawerDefaults(), open },

  // Right side drawer
  { ...drawerDefaults("right"), open },

  // Left side drawer
  { ...drawerDefaults("left"), open }
  // #endregion
]

export const inset = <Msg>(h: Html.H<Msg>, drawer: DrawerParts) => [
  // #region inset
  DrawerPopup(h, drawer, { variant: "inset" })?.children("...")
  // #endregion
]

export const menu = <Msg>(h: Html.H<Msg>, drawer: DrawerParts) =>
  // #region menu
  DrawerPanel(h, drawer, {
    children: [
      DrawerMenu(h).children(
        // Closes the drawer
        DrawerMenuItem(h, { element: DrawerClose(h, drawer) }).children("Edit"),
        DrawerMenuSeparator(h),
        // Leaves it open
        DrawerMenuItem(h, { variant: "destructive" }).children("Delete")
      )
    ]
  })
// #endregion

const MenuMessage = UiSchema.TaggedEnum({
  RequestedOpenPlaylists: {},
  RequestedClosePlaylists: {},
  ToggledShuffle: { checked: Schema.Boolean },
  PickedSort: { sort: Schema.String }
})

interface MenuModel {
  readonly playlistsOpen: boolean
  readonly shuffle: boolean
  readonly sort: string
}

export const menuTrigger = (h: Html.H<typeof MenuMessage.Type>, model: MenuModel) =>
  // #region menu-trigger
  Drawer(h, {
    key: "playlists",
    props: { ...drawerDefaults(), open: model.playlistsOpen },
    onEmit: {
      RequestedOpen: () => MenuMessage.RequestedOpenPlaylists(),
      RequestedClose: () => MenuMessage.RequestedClosePlaylists(),
      Settled: () => undefined,
      Snapped: () => undefined
    },
    view: (playlists) =>
      h.div.children(
        DrawerMenuTrigger(h, playlists).children("Add to Playlist"),
        DrawerPopup(h, playlists)?.attr("aria-label", "Playlists").children("...")
      )
  })
// #endregion

export const menuCheckbox = (h: Html.H<typeof MenuMessage.Type>, model: MenuModel) =>
  // #region menu-checkbox
  DrawerMenuCheckboxItem(h, {
    key: "shuffle",
    props: { checked: model.shuffle },
    onToggle: ({ checked }) => MenuMessage.ToggledShuffle({ checked }),
    children: ["Shuffle"]
  })
// #endregion

export const menuRadio = (h: Html.H<typeof MenuMessage.Type>, model: MenuModel) =>
  // #region menu-radio
  DrawerMenuGroup(h).children(
    DrawerMenuGroupLabel(h).children("Sort by"),
    RadioGroup(h, {
      props: { items: [{ value: "artist" }, { value: "album" }, { value: "title" }], value: model.sort },
      onEmit: { Picked: ({ value }) => MenuMessage.PickedSort({ sort: value }) },
      view: (radioGroup) =>
        DrawerMenuRadioGroup(h, radioGroup).children(
          DrawerMenuRadioItem(h, radioGroup, { value: "artist", children: ["Artist"] }),
          DrawerMenuRadioItem(h, radioGroup, { value: "album", children: ["Album"] }),
          DrawerMenuRadioItem(h, radioGroup, { value: "title", children: ["Title"] })
        )
    })
  )
// #endregion

const ChatMessage = UiSchema.TaggedEnum({ EditedDraft: { draft: ComposerValue }, SubmittedDraft: {} })

export const chat = (
  h: Html.H<typeof ChatMessage.Type>,
  model: { readonly draft: ComposerValue },
  drawer: DrawerParts
) =>
  // #region chat
  DrawerPopup(h, drawer, { class: "h-[calc(100dvh-3rem)]" })?.children(
    DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Chat")),
    h.div.class("min-h-0 flex-1").children(
      DrawerPanel(h, drawer, { children: ["Conversation"] })
    ),
    Composer(h, {
      class: "mx-3 mb-3",
      value: model.draft,
      onValueChange: (draft) => ChatMessage.EditedDraft({ draft }),
      onSubmit: () => ChatMessage.SubmittedDraft(),
      children: (composer) => [
        ComposerInput(h, composer, {
          element: h.div.attr("aria-label", "Message"),
          placeholder: "Write a message…"
        }),
        ComposerActions(h).children(
          ComposerActionGroup(h, { align: "end" }).children(
            Button(h, { element: ComposerSubmit(h, composer), size: "icon" })
              .attr("aria-label", "Send message")
              .children(Icon(h, "arrow-up", [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]]))
          )
        )
      ]
    })
  )
// #endregion
