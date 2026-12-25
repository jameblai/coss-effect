import { EllipsisIcon, Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Group, GroupSeparator } from "#ui/group"
import { menuDefaults, MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {}
})

const items = [
  { value: "edit", label: "Edit" },
  { value: "archive", label: "Archive" },
  { value: "share", label: "Share" },
  { value: "delete", label: "Delete" }
]

const FilesIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "files", [
    ["path", { d: "M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8" }],
    ["path", { d: "M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z" }],
    ["path", { d: "M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1" }]
  ])

const FilmIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "film", [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
    ["path", { d: "M7 3v18" }],
    ["path", { d: "M3 7.5h4" }],
    ["path", { d: "M3 12h18" }],
    ["path", { d: "M3 16.5h4" }],
    ["path", { d: "M17 3v18" }],
    ["path", { d: "M17 7.5h4" }],
    ["path", { d: "M17 16.5h4" }]
  ])

const EditIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "square-pen", [
    ["path", { d: "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }],
    ["path", {
      d: "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"
    }]
  ])

const ArchiveIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "archive", [
    ["rect", { width: "20", height: "5", x: "2", y: "3", rx: "1" }],
    ["path", { d: "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" }],
    ["path", { d: "M10 12h4" }]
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
    Menu(h, {
      props: { ...menuDefaults, align: "end", items, open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
        RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
        Picked: () => undefined,
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        Group(h).attr("aria-label", "File actions").children(
          Button(h, { variant: "outline" }).children(FilesIcon(h), "Files"),
          GroupSeparator(h),
          Button(h, { props: { disabled: true }, variant: "outline" }).children(FilmIcon(h), "Media"),
          GroupSeparator(h),
          Button(h, { element: MenuTrigger(h, menu), size: "icon", variant: "outline" })
            .attr("aria-label", "Menu")
            .children(EllipsisIcon(h, { class: "size-4" })),
          MenuPopup(h, menu).children(
            MenuItem(h, menu, { value: "edit" }).children(EditIcon(h), "Edit"),
            MenuItem(h, menu, { value: "archive" }).children(ArchiveIcon(h), "Archive"),
            MenuItem(h, menu, { value: "share" }).children(ShareIcon(h), "Share"),
            MenuItem(h, menu, { value: "delete", variant: "destructive" }).children(TrashIcon(h), "Delete")
          )
        )
    })
})
