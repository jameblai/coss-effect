import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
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
  MenuShortcut,
  menuSubDefaults,
  MenuSubPopup,
  MenuSubTrigger,
  MenuTrigger
} from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  RequestedOpenPlaylists: {},
  RequestedClosePlaylists: {},
  RequestedOpenRock: {},
  RequestedCloseRock: {},
  ToggledOption: { option: Schema.String },
  PickedSort: { sort: Schema.String }
})

const playback = [
  { value: "play", label: "Play" },
  { value: "pause", label: "Pause", disabled: true },
  { value: "previous", label: "Previous" },
  { value: "next", label: "Next" }
]

const options = [
  { value: "shuffle", label: "Shuffle" },
  { value: "repeat", label: "Repeat" },
  { value: "enhanced-audio", label: "Enhanced Audio", disabled: true }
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

const classics = [
  { value: "hard-rock", label: "Hard Rock" },
  { value: "soft-rock", label: "Soft Rock" },
  { value: "classic-rock", label: "Classic Rock" }
]

const others = [
  { value: "metal", label: "Metal" },
  { value: "punk", label: "Punk" },
  { value: "grunge", label: "Grunge" },
  { value: "alternative", label: "Alternative" },
  { value: "indie", label: "Indie" },
  { value: "electronic", label: "Electronic" }
]

/** The events that this menu has no use for. */
const ignored = {
  Picked: () => undefined,
  Highlighted: () => undefined,
  RequestedQuery: () => undefined,
  Settled: () => undefined
}

const PlayIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "play", [
    ["path", { d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" }]
  ])

const PauseIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "pause", [
    ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1" }],
    ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1" }]
  ])

const SkipBackIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "skip-back", [
    ["path", { d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z" }],
    ["path", { d: "M3 20V4" }]
  ])

const SkipForwardIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "skip-forward", [
    ["path", { d: "M21 4v16" }],
    ["path", { d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" }]
  ])

const TrashIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "trash", [
    ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
    ["path", { d: "M3 6h18" }],
    ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
  ])

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    open: Schema.Boolean,
    playlistsOpen: Schema.Boolean,
    rockOpen: Schema.Boolean,
    enabled: Schema.Array(Schema.String),
    sort: Schema.NullOr(Schema.String)
  }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, playlistsOpen: false, rockOpen: false, enabled: [], sort: null }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    RequestedOpenPlaylists: ($) => $.evolve({ playlistsOpen: true }),
    RequestedClosePlaylists: ($) => $.evolve({ playlistsOpen: false }),
    RequestedOpenRock: ($) => $.evolve({ rockOpen: true }),
    RequestedCloseRock: ($) => $.evolve({ rockOpen: false }),
    ToggledOption: ($, { option }) =>
      $.evolve({
        enabled: $.model.enabled.includes(option)
          ? $.model.enabled.filter((value) => value !== option)
          : [...$.model.enabled, option]
      }),
    PickedSort: ($, { sort }) => $.evolve({ sort })
  },
  view: (h, model) =>
    Menu(h, {
      props: {
        ...menuDefaults,
        items: [
          ...playback,
          ...options.map((option) => ({ ...option, checked: model.enabled.includes(option.value) })),
          ...sorts.map((sort) => ({ ...sort, checked: sort.value === model.sort })),
          { value: "auto-save", label: "Auto save", checked: model.enabled.includes("auto-save") },
          { value: "playlists", label: "Add to Playlist" },
          { value: "delete", label: "Delete" }
        ],
        open: model.open
      },
      onEmit: {
        ...ignored,
        RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
        RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
        Picked: ({ checked, value }) => {
          // Only the checkbox and the radio items have a `checked`.
          if (checked === undefined) return undefined
          return sorts.some((sort) => sort.value === value)
            ? ParticleMessage.PickedSort({ sort: value })
            : ParticleMessage.ToggledOption({ option: value })
        }
      },
      view: (menu) =>
        h.div.children(
          Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
          MenuPopup(h, menu).children(
            MenuGroup(h, menu, { group: "playback" }).children(
              MenuGroupLabel(h, menu, { group: "playback" }).children("Playback"),
              MenuItem(h, menu, { value: "play" }).children(
                PlayIcon(h),
                "Play",
                MenuShortcut(h).children("⌘P")
              ),
              MenuItem(h, menu, { value: "pause" }).children(
                PauseIcon(h),
                "Pause",
                MenuShortcut(h).children("⇧⌘P")
              ),
              MenuItem(h, menu, { value: "previous" }).children(
                SkipBackIcon(h),
                "Previous",
                MenuShortcut(h).children("⌘[")
              ),
              MenuItem(h, menu, { value: "next" }).children(
                SkipForwardIcon(h),
                "Next",
                MenuShortcut(h).children("⌘]")
              )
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
              props: { ...menuSubDefaults, items: playlists, open: model.playlistsOpen, parentItem: "playlists" },
              onEmit: {
                ...ignored,
                RequestedOpen: () => ParticleMessage.RequestedOpenPlaylists(),
                RequestedClose: () => ParticleMessage.RequestedClosePlaylists()
              },
              view: (playlistsMenu) =>
                h.div.children(
                  MenuSubTrigger(h, menu, playlistsMenu, { value: "playlists" }).children("Add to Playlist"),
                  MenuSubPopup(h, playlistsMenu).children(
                    MenuItem(h, playlistsMenu, { value: "jazz" }).children("Jazz"),
                    Menu(h, {
                      props: {
                        ...menuSubDefaults,
                        items: [...classics, ...others],
                        open: model.rockOpen,
                        parentItem: "rock"
                      },
                      onEmit: {
                        ...ignored,
                        RequestedOpen: () => ParticleMessage.RequestedOpenRock(),
                        RequestedClose: () => ParticleMessage.RequestedCloseRock()
                      },
                      view: (rockMenu) =>
                        h.div.children(
                          MenuSubTrigger(h, playlistsMenu, rockMenu, { value: "rock" }).children("Rock"),
                          MenuSubPopup(h, rockMenu).children(
                            classics.map(({ label, value }) => MenuItem(h, rockMenu, { value }).children(label)),
                            MenuSeparator(h, rockMenu),
                            others.map(({ label, value }) => MenuItem(h, rockMenu, { value }).children(label))
                          )
                        )
                    }),
                    MenuItem(h, playlistsMenu, { value: "pop" }).children("Pop")
                  )
                )
            }),
            MenuSeparator(h, menu),
            MenuItem(h, menu, { value: "delete", variant: "destructive" }).children(
              TrashIcon(h),
              "Delete",
              MenuShortcut(h).children("⌘⌫")
            )
          )
        )
    })
})
