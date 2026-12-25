import { ChevronDownIcon, Icon } from "#lib/icons"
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
  { value: "share", label: "Share link" },
  { value: "download", label: "Download" },
  { value: "duplicate", label: "Duplicate" }
]

const ShareIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "share", [
    ["path", { d: "M12 2v13" }],
    ["path", { d: "m16 6-4-4-4 4" }],
    ["path", { d: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" }]
  ])

const DownloadIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "download", [
    ["path", { d: "M12 15V3" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
    ["path", { d: "m7 10 5 5 5-5" }]
  ])

const EditIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "square-pen", [
    ["path", { d: "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }],
    ["path", {
      d: "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"
    }]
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
        Group(h).attr("aria-label", "Subscription actions").children(
          Button(h).children("Subscribe"),
          GroupSeparator(h, { class: "bg-primary/72" }),
          Button(h, { element: MenuTrigger(h, menu), size: "icon" })
            .attr("aria-label", "More options")
            .children(ChevronDownIcon(h, { class: "size-4" })),
          MenuPopup(h, menu).children(
            MenuItem(h, menu, { value: "share" }).children(ShareIcon(h), "Share link"),
            MenuItem(h, menu, { value: "download" }).children(DownloadIcon(h), "Download"),
            MenuItem(h, menu, { value: "duplicate" }).children(EditIcon(h), "Duplicate")
          )
        )
    })
})
