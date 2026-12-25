import { EllipsisIcon, Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  DrawerClose,
  drawerDefaults,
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
  DrawerTrigger
} from "#ui/drawer"
import {
  MenuCheckboxItem,
  menuDefaults,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  menuSubDefaults,
  MenuSubPopup,
  MenuSubTrigger,
  MenuTrigger
} from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { Drawer, Menu, RadioGroup } from "effect/ui/kit"

const Popup = Schema.Literals(["menu", "playlist", "rock"])

const ParticleMessage = UiSchema.TaggedEnum({
  ChangedScreen: { isMobile: Schema.Boolean },
  RequestedOpenPopup: { popup: Popup },
  RequestedClosePopup: { popup: Popup },
  ToggledOption: { value: Schema.String, checked: Schema.Boolean },
  PickedSort: { value: Schema.String }
})

const PencilIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "pencil", [
    [
      "path",
      {
        d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
      }
    ],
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

const actions = [
  { value: "edit", label: "Edit", icon: PencilIcon },
  { value: "duplicate", label: "Duplicate", icon: CopyIcon },
  { value: "share", label: "Share", icon: ShareIcon }
]
const options = [
  { value: "shuffle", label: "Shuffle" },
  { value: "repeat", label: "Repeat" },
  { value: "enhanced", label: "Enhanced Audio", disabled: true }
]
const sorts = [
  { value: "artist", label: "Artist" },
  { value: "album", label: "Album" },
  { value: "title", label: "Title" }
]
const playlists = [
  { value: "jazz", label: "Jazz" },
  { value: "rock", label: "Rock" },
  { value: "pop", label: "Pop" }
]
const rock = [
  { value: "hard-rock", label: "Hard Rock" },
  { value: "soft-rock", label: "Soft Rock" },
  { value: "classic-rock", label: "Classic Rock" }
]
const moreRock = [
  { value: "metal", label: "Metal" },
  { value: "punk", label: "Punk" },
  { value: "grunge", label: "Grunge" },
  { value: "alternative", label: "Alternative" },
  { value: "indie", label: "Indie" },
  { value: "electronic", label: "Electronic" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    isMobile: Schema.Boolean,
    open: Schema.Struct({ menu: Schema.Boolean, playlist: Schema.Boolean, rock: Schema.Boolean }),
    checked: Schema.Record(Schema.String, Schema.Boolean),
    sort: Schema.String
  }),
  message: ParticleMessage
}).make({
  init: () => ({
    isMobile: false,
    open: { menu: false, playlist: false, rock: false },
    checked: {},
    sort: "artist"
  }),
  update: {
    ChangedScreen: ($, { isMobile }) => $.evolve({ isMobile }),
    RequestedOpenPopup: ($, { popup }) => $.evolve({ open: (open) => ({ ...open, [popup]: true }) }),
    RequestedClosePopup: ($, { popup }) => $.evolve({ open: (open) => ({ ...open, [popup]: false }) }),
    ToggledOption: ($, { checked, value }) => $.evolve({ checked: (options) => ({ ...options, [value]: checked }) }),
    PickedSort: ($, { value }) => $.evolve({ sort: value })
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery("(max-width: 799px)", (isMobile) => ParticleMessage.ChangedScreen({ isMobile }))
  ],
  view: (h, model) => {
    const requests = (popup: typeof Popup.Type) => ({
      RequestedOpen: () => ParticleMessage.RequestedOpenPopup({ popup }),
      RequestedClose: () => ParticleMessage.RequestedClosePopup({ popup }),
      Settled: () => undefined
    })
    const isChecked = (value: string) => model.checked[value] === true
    const trigger = { size: "icon", variant: "outline" } as const

    if (model.isMobile) {
      const onEmit = (popup: typeof Popup.Type) => ({ ...requests(popup), Snapped: () => undefined })
      return Drawer(h, {
        key: "menu",
        props: { ...drawerDefaults(), open: model.open.menu },
        onEmit: onEmit("menu"),
        view: (drawer) =>
          h.div.children(
            Button(h, { ...trigger, element: DrawerTrigger(h, drawer) })
              .attr("aria-label", "Open menu")
              .children(EllipsisIcon(h)),
            DrawerPopup(h, drawer, { showBar: true })?.attr("aria-label", "Actions").children(
              DrawerPanel(h, drawer, {
                key: "menu-panel",
                children: [
                  DrawerMenu(h).children(
                    DrawerMenuGroup(h).children(
                      DrawerMenuGroupLabel(h).children("Actions"),
                      actions.map(({ icon, label }) =>
                        DrawerMenuItem(h, { element: DrawerClose(h, drawer) }).children(icon(h), label)
                      )
                    ),
                    DrawerMenuSeparator(h),
                    options.map(({ disabled, label, value }) =>
                      DrawerMenuCheckboxItem(h, {
                        key: value,
                        props: { checked: isChecked(value), disabled },
                        onToggle: ({ checked }) => ParticleMessage.ToggledOption({ value, checked }),
                        children: [label]
                      })
                    ),
                    DrawerMenuSeparator(h),
                    DrawerMenuGroup(h).children(
                      DrawerMenuGroupLabel(h).children("Sort by"),
                      RadioGroup(h, {
                        props: { items: sorts, value: model.sort },
                        onEmit: { Picked: ({ value }) => ParticleMessage.PickedSort({ value }) },
                        view: (radioGroup) =>
                          DrawerMenuRadioGroup(h, radioGroup).children(
                            sorts.map(({ label, value }) =>
                              DrawerMenuRadioItem(h, radioGroup, { value, children: [label] })
                            )
                          )
                      })
                    ),
                    DrawerMenuSeparator(h),
                    DrawerMenuCheckboxItem(h, {
                      key: "auto-save",
                      props: { checked: isChecked("auto-save") },
                      onToggle: ({ checked }) => ParticleMessage.ToggledOption({ value: "auto-save", checked }),
                      variant: "switch",
                      children: ["Auto save"]
                    }),
                    DrawerMenuSeparator(h),
                    Drawer(h, {
                      key: "playlist",
                      props: { ...drawerDefaults(), open: model.open.playlist },
                      onEmit: onEmit("playlist"),
                      view: (playlistDrawer) =>
                        h.div.children(
                          DrawerMenuTrigger(h, playlistDrawer).children("Add to Playlist"),
                          DrawerPopup(h, playlistDrawer, { showBar: true })?.attr("aria-label", "Add to Playlist")
                            .children(
                              DrawerPanel(h, playlistDrawer, {
                                key: "playlist-panel",
                                children: [
                                  DrawerMenu(h).children(
                                    DrawerMenuGroup(h).children(DrawerMenuGroupLabel(h).children("Add to Playlist")),
                                    DrawerMenuItem(h, { element: DrawerClose(h, playlistDrawer) }).children("Jazz"),
                                    Drawer(h, {
                                      key: "rock",
                                      props: { ...drawerDefaults(), open: model.open.rock },
                                      onEmit: onEmit("rock"),
                                      view: (rockDrawer) => {
                                        const item = ({ label }: { readonly label: string }) =>
                                          DrawerMenuItem(h, { element: DrawerClose(h, rockDrawer) }).children(label)
                                        return h.div.children(
                                          DrawerMenuTrigger(h, rockDrawer).children("Rock"),
                                          DrawerPopup(h, rockDrawer, { showBar: true })?.attr("aria-label", "Rock")
                                            .children(
                                              DrawerPanel(h, rockDrawer, {
                                                key: "rock-panel",
                                                children: [
                                                  DrawerMenu(h).children(
                                                    DrawerMenuGroup(h).children(
                                                      DrawerMenuGroupLabel(h).children("Rock")
                                                    ),
                                                    rock.map(item),
                                                    DrawerMenuSeparator(h),
                                                    moreRock.map(item)
                                                  )
                                                ]
                                              })
                                            )
                                        )
                                      }
                                    }),
                                    DrawerMenuItem(h, { element: DrawerClose(h, playlistDrawer) }).children("Pop")
                                  )
                                ]
                              })
                            )
                        )
                    }),
                    DrawerMenuSeparator(h),
                    DrawerMenuGroup(h).children(
                      DrawerMenuGroupLabel(h).children("Danger zone"),
                      DrawerMenuItem(h, { element: DrawerClose(h, drawer), variant: "destructive" }).children(
                        TrashIcon(h),
                        "Delete"
                      )
                    )
                  )
                ]
              })
            )
          )
      })
    }

    const onEmit = (popup: typeof Popup.Type) => ({
      ...requests(popup),
      Picked: () => undefined,
      Highlighted: () => undefined,
      RequestedQuery: () => undefined
    })
    return Menu(h, {
      key: "menu",
      props: {
        ...menuDefaults,
        items: [
          ...actions.map(({ label, value }) => ({ value, label })),
          ...options.map((option) => ({ ...option, checked: isChecked(option.value) })),
          ...sorts.map((sort) => ({ ...sort, checked: sort.value === model.sort })),
          { value: "auto-save", label: "Auto save", checked: isChecked("auto-save") },
          { value: "playlist", label: "Add to Playlist" },
          { value: "delete", label: "Delete" }
        ],
        open: model.open.menu
      },
      onEmit: {
        ...onEmit("menu"),
        // `checked` is only there for a checkbox item or a radio item.
        Picked: ({ checked, value }) =>
          checked === undefined
            ? undefined
            : sorts.some((sort) => sort.value === value)
            ? ParticleMessage.PickedSort({ value })
            : ParticleMessage.ToggledOption({ value, checked })
      },
      view: (menu) =>
        h.div.children(
          Button(h, { ...trigger, element: MenuTrigger(h, menu) })
            .attr("aria-label", "Open menu")
            .children(EllipsisIcon(h)),
          MenuPopup(h, menu).children(
            MenuGroup(h, menu, { group: "actions" }).children(
              MenuGroupLabel(h, menu, { group: "actions" }).children("Actions"),
              actions.map(({ icon, label, value }) => MenuItem(h, menu, { value }).children(icon(h), label))
            ),
            MenuSeparator(h, menu),
            options.map(({ label, value }) => MenuCheckboxItem(h, menu, { value }).children(label)),
            MenuSeparator(h, menu),
            MenuGroup(h, menu, { group: "sort" }).children(
              MenuGroupLabel(h, menu, { group: "sort" }).children("Sort by"),
              MenuRadioGroup(h, menu).children(
                sorts.map(({ label, value }) => MenuRadioItem(h, menu, { value }).children(label))
              )
            ),
            MenuSeparator(h, menu),
            MenuCheckboxItem(h, menu, { value: "auto-save", variant: "switch" }).children("Auto save"),
            MenuSeparator(h, menu),
            Menu(h, {
              key: "playlist",
              props: { ...menuSubDefaults, items: playlists, open: model.open.playlist, parentItem: "playlist" },
              onEmit: onEmit("playlist"),
              view: (playlistMenu) =>
                h.div.children(
                  MenuSubTrigger(h, menu, playlistMenu, { value: "playlist" }).children("Add to Playlist"),
                  MenuSubPopup(h, playlistMenu).children(
                    MenuItem(h, playlistMenu, { value: "jazz" }).children("Jazz"),
                    Menu(h, {
                      key: "rock",
                      props: {
                        ...menuSubDefaults,
                        items: [...rock, ...moreRock],
                        open: model.open.rock,
                        parentItem: "rock"
                      },
                      onEmit: onEmit("rock"),
                      view: (rockMenu) => {
                        const item = ({ label, value }: { readonly label: string; readonly value: string }) =>
                          MenuItem(h, rockMenu, { value }).children(label)
                        return h.div.children(
                          MenuSubTrigger(h, playlistMenu, rockMenu, { value: "rock" }).children("Rock"),
                          MenuSubPopup(h, rockMenu).children(
                            rock.map(item),
                            MenuSeparator(h, rockMenu),
                            moreRock.map(item)
                          )
                        )
                      }
                    }),
                    MenuItem(h, playlistMenu, { value: "pop" }).children("Pop")
                  )
                )
            }),
            MenuSeparator(h, menu),
            MenuGroup(h, menu, { group: "danger" }).children(
              MenuGroupLabel(h, menu, { group: "danger" }).children("Danger zone"),
              MenuItem(h, menu, { value: "delete", variant: "destructive" }).children(TrashIcon(h), "Delete")
            )
          )
        )
    })
  }
})
