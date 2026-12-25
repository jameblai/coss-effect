import { DirectionProvider as CossDirectionProvider } from "@base-ui/react/direction-provider"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  DropdownMenu as CossDropdownMenu,
  DropdownMenuCheckboxItem as CossDropdownMenuCheckboxItem,
  DropdownMenuContent as CossDropdownMenuContent,
  DropdownMenuGroup as CossDropdownMenuGroup,
  DropdownMenuItem as CossDropdownMenuItem,
  DropdownMenuLabel as CossDropdownMenuLabel,
  DropdownMenuRadioGroup as CossDropdownMenuRadioGroup,
  DropdownMenuRadioItem as CossDropdownMenuRadioItem,
  DropdownMenuSeparator as CossDropdownMenuSeparator,
  DropdownMenuShortcut as CossDropdownMenuShortcut,
  DropdownMenuSub as CossDropdownMenuSub,
  DropdownMenuSubContent as CossDropdownMenuSubContent,
  DropdownMenuSubTrigger as CossDropdownMenuSubTrigger,
  DropdownMenuTrigger as CossDropdownMenuTrigger,
  Menu as CossMenu,
  MenuCheckboxItem as CossMenuCheckboxItem,
  MenuGroup as CossMenuGroup,
  MenuGroupLabel as CossMenuGroupLabel,
  MenuItem as CossMenuItem,
  MenuLinkItem as CossMenuLinkItem,
  MenuPopup as CossMenuPopup,
  MenuRadioGroup as CossMenuRadioGroup,
  MenuRadioItem as CossMenuRadioItem,
  MenuSeparator as CossMenuSeparator,
  MenuShortcut as CossMenuShortcut,
  MenuSub as CossMenuSub,
  MenuSubPopup as CossMenuSubPopup,
  MenuSubTrigger as CossMenuSubTrigger,
  MenuTrigger as CossMenuTrigger
} from "@coss/ui/components/menu"
import {
  Table as CossTable,
  TableBody as CossTableBody,
  TableCell as CossTableCell,
  TableHead as CossTableHead,
  TableHeader as CossTableHeader,
  TableRow as CossTableRow
} from "@coss/ui/components/table"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Menu, type MenuItem as KitMenuItem, type MenuProps } from "effect/ui/kit"
import {
  PauseIcon as CossPauseIcon,
  PlayIcon as CossPlayIcon,
  SkipBackIcon as CossSkipBackIcon,
  SkipForwardIcon as CossSkipForwardIcon,
  TrashIcon as CossTrashIcon
} from "lucide-react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  MenuCheckboxItem,
  menuDefaults,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  type MenuParts,
  MenuPopup,
  type MenuPopupOptions,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  menuSubDefaults,
  MenuSubPopup,
  MenuSubTrigger,
  MenuTrigger
} from "#ui/menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#ui/table"
import { parity } from "../support/parity.tsx"

type H = Html.H<never>

const ignore = {
  Highlighted: () => undefined,
  Picked: () => undefined,
  RequestedClose: () => undefined,
  RequestedOpen: () => undefined,
  RequestedQuery: () => undefined,
  Settled: () => undefined
}

// The text around the trigger, as in a styled heading, cell or addon. The kit draws the popup there: none of it may reach it.
const styledAncestor =
  "font-mono text-xl text-red-600 font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

// The trigger sits in the middle of a tall box, so the popup fits on every side.
const frame = "flex h-[36rem] items-center justify-center"

const PlayIcon = (h: H) => Icon(h, "play", [["path", { d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" }]])
const PauseIcon = (h: H) =>
  Icon(h, "pause", [
    ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1" }],
    ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1" }]
  ])
const SkipBackIcon = (h: H) =>
  Icon(h, "skip-back", [
    ["path", { d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z" }],
    ["path", { d: "M3 20V4" }]
  ])
const SkipForwardIcon = (h: H) =>
  Icon(h, "skip-forward", [
    ["path", { d: "M21 4v16" }],
    ["path", { d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" }]
  ])
const TrashIcon = (h: H) =>
  Icon(h, "trash", [
    ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
    ["path", { d: "M3 6h18" }],
    ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
  ])

interface Case {
  readonly reference: ReactNode
  readonly items: ReadonlyArray<KitMenuItem>
  readonly effect: (h: H, menu: MenuParts) => View.Children<never>
  /** coss's `MenuPopup` props. */
  readonly popup?: Record<string, unknown>
  /** The kit's props, beside `open`, `items` and `menuDefaults`. */
  readonly props?: Partial<MenuProps>
  readonly options?: MenuPopupOptions<never>
  /** Attributes of the popup, on both sides. */
  readonly attrs?: Readonly<Record<string, string>>
  readonly interact?: (body: HTMLElement) => Promise<void>
}

/** An open menu under an outline button, as every coss example draws it. */
const openMenu = (c: Case) =>
  parity({
    reference: (
      <CossDirectionProvider direction={document.documentElement.dir === "rtl" ? "rtl" : "ltr"}>
        <div className={frame}>
          <CossMenu open>
            <CossMenuTrigger render={<CossButton variant="outline" />}>Open menu</CossMenuTrigger>
            <CossMenuPopup {...c.popup} {...c.attrs}>{c.reference}</CossMenuPopup>
          </CossMenu>
        </div>
      </CossDirectionProvider>
    ),
    effect: (h) =>
      Menu(h, {
        props: { open: true, items: c.items, ...menuDefaults, ...c.props },
        onEmit: ignore,
        view: (menu) =>
          h.div.class(frame).children(
            Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
            MenuPopup(h, menu, { ...c.options, element: h.div.attrs(c.attrs ?? {}) }).children(c.effect(h, menu))
          )
      }),
    interact: c.interact
  })

const profile = {
  items: [
    { value: "profile", label: "Profile" },
    { value: "settings", label: "Settings" },
    { value: "log-out", label: "Log out" }
  ],
  reference: (
    <>
      <CossMenuItem closeOnClick>Profile</CossMenuItem>
      <CossMenuItem closeOnClick>Settings</CossMenuItem>
      <CossMenuItem closeOnClick>Log out</CossMenuItem>
    </>
  ),
  effect: (h: H, menu: MenuParts) => [
    MenuItem(h, menu, { value: "profile" }).children("Profile"),
    MenuItem(h, menu, { value: "settings" }).children("Settings"),
    MenuItem(h, menu, { value: "log-out" }).children("Log out")
  ]
}

const playlists = [
  { value: "jazz", label: "Jazz" },
  { value: "rock", label: "Rock" },
  { value: "pop", label: "Pop" }
]
const rock = [
  { value: "hard-rock", label: "Hard Rock" },
  { value: "soft-rock", label: "Soft Rock" },
  { value: "metal", label: "Metal" }
]

// A menu with a submenu open, and a submenu open in that one. Each submenu's trigger is the last item, so the items of
// the three popups come in the same order in both documents, and the first popup is as wide as a whole number of
// pixels: the kit measures it in whole pixels to centre it, which puts one 136.7px wide a pixel to the left.
const nestedMenu = () =>
  parity({
    reference: (
      <div className={frame}>
        <CossMenu open>
          <CossMenuTrigger render={<CossButton variant="outline" />}>Open menu</CossMenuTrigger>
          <CossMenuPopup className="w-40">
            <CossMenuItem>Item one</CossMenuItem>
            <CossMenuItem>Item two</CossMenuItem>
            <CossMenuSub open>
              <CossMenuSubTrigger>Add to Playlist</CossMenuSubTrigger>
              <CossMenuSubPopup>
                <CossMenuItem>Jazz</CossMenuItem>
                <CossMenuItem>Pop</CossMenuItem>
                <CossMenuSub open>
                  <CossMenuSubTrigger>Rock</CossMenuSubTrigger>
                  <CossMenuSubPopup className="w-40">
                    <CossMenuItem>Hard Rock</CossMenuItem>
                    <CossMenuItem>Soft Rock</CossMenuItem>
                    <CossMenuSeparator />
                    <CossMenuItem>Metal</CossMenuItem>
                  </CossMenuSubPopup>
                </CossMenuSub>
              </CossMenuSubPopup>
            </CossMenuSub>
          </CossMenuPopup>
        </CossMenu>
      </div>
    ),
    effect: (h) =>
      Menu(h, {
        props: {
          open: true,
          items: [
            { value: "one", label: "Item one" },
            { value: "playlist", label: "Add to Playlist" },
            { value: "two", label: "Item two" }
          ],
          ...menuDefaults
        },
        onEmit: ignore,
        view: (menu) =>
          h.div.class(frame).children(
            Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
            MenuPopup(h, menu, { class: "w-40" }).children(
              MenuItem(h, menu, { value: "one" }).children("Item one"),
              MenuItem(h, menu, { value: "two" }).children("Item two"),
              Menu(h, {
                props: { open: true, items: playlists, parentItem: "playlist", ...menuSubDefaults },
                onEmit: ignore,
                view: (playlist) =>
                  h.div.children(
                    MenuSubTrigger(h, menu, playlist, { value: "playlist" }).children("Add to Playlist"),
                    MenuSubPopup(h, playlist).children(
                      MenuItem(h, playlist, { value: "jazz" }).children("Jazz"),
                      MenuItem(h, playlist, { value: "pop" }).children("Pop"),
                      Menu(h, {
                        props: { open: true, items: rock, parentItem: "rock", ...menuSubDefaults },
                        onEmit: ignore,
                        view: (genre) =>
                          h.div.children(
                            MenuSubTrigger(h, playlist, genre, { value: "rock" }).children("Rock"),
                            MenuSubPopup(h, genre, { class: "w-40" })
                              .children(
                                MenuItem(h, genre, { value: "hard-rock" }).children("Hard Rock"),
                                MenuItem(h, genre, { value: "soft-rock" }).children("Soft Rock"),
                                MenuSeparator(h, genre),
                                MenuItem(h, genre, { value: "metal" }).children("Metal")
                              )
                          )
                      })
                    )
                  )
              })
            )
          )
      })
  })

describe("menu", () => {
  afterEach(async () => {
    document.documentElement.removeAttribute("dir")
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("closed: the trigger alone", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossMenu>
            <CossMenuTrigger className="font-bold">Open menu</CossMenuTrigger>
            <CossMenuPopup>
              <CossMenuItem>Profile</CossMenuItem>
            </CossMenuPopup>
          </CossMenu>
        </div>
      ),
      effect: (h) =>
        Menu(h, {
          props: { open: false, items: profile.items, ...menuDefaults },
          onEmit: ignore,
          view: (menu) =>
            h.div.class(frame).children(
              MenuTrigger(h, menu, { class: "font-bold" }).children("Open menu"),
              MenuPopup(h, menu).children(profile.effect(h, menu))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a disabled trigger that opens on hover", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossMenu>
            <CossMenuTrigger disabled openOnHover render={<CossButton variant="outline" />}>Hover me</CossMenuTrigger>
          </CossMenu>
        </div>
      ),
      effect: (h) =>
        Menu(h, {
          props: { open: false, items: [], ...menuDefaults },
          onEmit: ignore,
          view: (menu) =>
            h.div.class(frame).children(
              Button(h, {
                element: MenuTrigger(h, menu, { disabled: true, openOnHover: true }),
                disabled: true,
                variant: "outline"
              }).children("Hover me")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, below by default", async () => {
    const result = await openMenu(profile)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("on the top, aligned to the start", async () => {
    const result = await openMenu({ ...profile, popup: { align: "start", side: "top" }, props: { align: "start", side: "top" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("on the bottom, aligned to the start", async () => {
    const result = await openMenu({ ...profile, popup: { align: "start", side: "bottom" }, props: { align: "start", side: "bottom" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("on the bottom, aligned to the end", async () => {
    const result = await openMenu({ ...profile, popup: { align: "end", side: "bottom" }, props: { align: "end", side: "bottom" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("on the left, aligned to the end", async () => {
    const result = await openMenu({ ...profile, popup: { align: "end", side: "left" }, props: { align: "end", side: "left" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("on the right, aligned to the start", async () => {
    const result = await openMenu({ ...profile, popup: { align: "start", side: "right" }, props: { align: "start", side: "right" } })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("with offsets, a width of its own and a name", async () => {
    const result = await openMenu({
      ...profile,
      attrs: { "aria-label": "Account" },
      popup: { align: "start", alignOffset: 6, className: "w-56", sideOffset: 10 },
      props: { align: "start", alignOffset: 6, sideOffset: 10 },
      options: { class: "w-56" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // The kit centres the popup by its width in whole pixels, so one 130.5px wide lands on the pixel before the
  // reference's. No class or prop knows the fraction. It is the same popup, a pixel aside, and so is all in it.
  it("centred, as wide as a fraction of a pixel: a pixel to the left", async () => {
    const result = await openMenu({ ...profile, popup: { className: "w-[130.5px]" }, options: { class: "w-[130.5px]" } })
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup: box 575,308 130.5×94 is 574,308 130.5×94",
        "div[2] > menu-positioner > menu-popup > div: box 576,309 128.5×92 is 575,309 128.5×92",
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: box 580,313 120.5×28 is 579,313 120.5×28",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: box 580,341 120.5×28 is 579,341 120.5×28",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: box 580,369 120.5×28 is 579,369 120.5×28",
      ]
    `)
  })

  const player: Case = {
    items: [
      { value: "play", label: "Play" },
      { value: "pause", label: "Pause", disabled: true },
      { value: "previous", label: "Previous" },
      { value: "next", label: "Next" },
      { value: "shuffle", label: "Shuffle" },
      { value: "repeat", label: "Repeat", checked: true },
      { value: "enhanced", label: "Enhanced Audio", disabled: true },
      { value: "artist", label: "Artist" },
      { value: "album", label: "Album", checked: true },
      { value: "title", label: "Title", disabled: true },
      { value: "auto-save", label: "Auto save", checked: true },
      { value: "playlist", label: "Add to Playlist" },
      { value: "delete", label: "Delete" }
    ],
    popup: { align: "start" },
    props: { align: "start" },
    reference: (
      <>
        <CossMenuGroup>
          <CossMenuGroupLabel>Playback</CossMenuGroupLabel>
          <CossMenuItem>
            <CossPlayIcon aria-hidden="true" />
            Play
            <CossMenuShortcut>⌘P</CossMenuShortcut>
          </CossMenuItem>
          <CossMenuItem disabled>
            <CossPauseIcon aria-hidden="true" />
            Pause
            <CossMenuShortcut>⇧⌘P</CossMenuShortcut>
          </CossMenuItem>
          <CossMenuItem>
            <CossSkipBackIcon aria-hidden="true" />
            Previous
            <CossMenuShortcut>⌘[</CossMenuShortcut>
          </CossMenuItem>
          <CossMenuItem>
            <CossSkipForwardIcon aria-hidden="true" />
            Next
            <CossMenuShortcut>⌘]</CossMenuShortcut>
          </CossMenuItem>
        </CossMenuGroup>
        <CossMenuSeparator />
        <CossMenuCheckboxItem>Shuffle</CossMenuCheckboxItem>
        <CossMenuCheckboxItem defaultChecked>Repeat</CossMenuCheckboxItem>
        <CossMenuCheckboxItem disabled>Enhanced Audio</CossMenuCheckboxItem>
        <CossMenuSeparator />
        <CossMenuGroup>
          <CossMenuGroupLabel>Sort by</CossMenuGroupLabel>
          <CossMenuRadioGroup defaultValue="album">
            <CossMenuRadioItem value="artist">Artist</CossMenuRadioItem>
            <CossMenuRadioItem value="album">Album</CossMenuRadioItem>
            <CossMenuRadioItem disabled value="title">Title</CossMenuRadioItem>
          </CossMenuRadioGroup>
        </CossMenuGroup>
        <CossMenuSeparator />
        <CossMenuCheckboxItem defaultChecked variant="switch">Auto save</CossMenuCheckboxItem>
        <CossMenuSeparator />
        <CossMenuSub open={false}>
          <CossMenuSubTrigger>Add to Playlist</CossMenuSubTrigger>
          <CossMenuSubPopup>
            <CossMenuItem>Jazz</CossMenuItem>
          </CossMenuSubPopup>
        </CossMenuSub>
        <CossMenuSeparator />
        <CossMenuItem variant="destructive">
          <CossTrashIcon aria-hidden="true" />
          Delete
          <CossMenuShortcut>⌘⌫</CossMenuShortcut>
        </CossMenuItem>
      </>
    ),
    effect: (h, menu) => [
      MenuGroup(h, menu, { group: "playback" }).children(
        MenuGroupLabel(h, menu, { group: "playback" }).children("Playback"),
        MenuItem(h, menu, { value: "play" }).children(PlayIcon(h), "Play", MenuShortcut(h).children("⌘P")),
        MenuItem(h, menu, { value: "pause" }).children(PauseIcon(h), "Pause", MenuShortcut(h).children("⇧⌘P")),
        MenuItem(h, menu, { value: "previous" }).children(SkipBackIcon(h), "Previous", MenuShortcut(h).children("⌘[")),
        MenuItem(h, menu, { value: "next" }).children(SkipForwardIcon(h), "Next", MenuShortcut(h).children("⌘]"))
      ),
      MenuSeparator(h, menu),
      MenuCheckboxItem(h, menu, { value: "shuffle" }).children("Shuffle"),
      MenuCheckboxItem(h, menu, { value: "repeat" }).children("Repeat"),
      MenuCheckboxItem(h, menu, { value: "enhanced" }).children("Enhanced Audio"),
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
      MenuCheckboxItem(h, menu, { value: "auto-save", variant: "switch" }).children("Auto save"),
      MenuSeparator(h, menu),
      Menu(h, {
        props: { open: false, items: playlists, parentItem: "playlist", ...menuSubDefaults },
        onEmit: ignore,
        view: (submenu) =>
          h.div.children(
            MenuSubTrigger(h, menu, submenu, { value: "playlist" }).children("Add to Playlist"),
            MenuSubPopup(h, submenu).children(MenuItem(h, submenu, { value: "jazz" }).children("Jazz"))
          )
      }),
      MenuSeparator(h, menu),
      MenuItem(h, menu, { value: "delete", variant: "destructive" }).children(
        TrashIcon(h),
        "Delete",
        MenuShortcut(h).children("⌘⌫")
      )
    ]
  }

  it("a music player's menu: every kind of item", async () => {
    await page.viewport(1280, 1400)
    const result = await openMenu(player)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("every kind of item on a small screen, too tall for it", async () => {
    await page.viewport(400, 700)
    const result = await openMenu(player)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("every kind of item, dark and right to left", async () => {
    await page.viewport(1280, 1400)
    document.documentElement.dir = "rtl"
    document.documentElement.classList.add("dark")
    const result = await openMenu({ ...player, popup: {}, props: {} })
    expect(result.pixels).toEqual([])
    // A fraction the kit rounds, on the point a popup would grow from. Nothing here grows.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup: --transform-origin "77.99999999999996px -4px" is "78px -4px"",
        "div[2] > menu-positioner > menu-popup > div > menu-item > menu-shortcut: --transform-origin "77.99999999999996px -4px" is "78px -4px"",
      ]
    `)
  })

  it("switches: on, off and disabled", async () => {
    const result = await openMenu({
      items: [
        { value: "auto-save", label: "Auto save", checked: true },
        { value: "notifications", label: "Notifications" },
        { value: "dark-mode", label: "Dark mode", checked: true, disabled: true },
        { value: "beta", label: "Beta", disabled: true }
      ],
      popup: { align: "start" },
      props: { align: "start" },
      reference: (
        <>
          <CossMenuCheckboxItem checked variant="switch">Auto save</CossMenuCheckboxItem>
          <CossMenuCheckboxItem className="font-bold" variant="switch">Notifications</CossMenuCheckboxItem>
          <CossMenuCheckboxItem checked disabled variant="switch">Dark mode</CossMenuCheckboxItem>
          <CossMenuCheckboxItem disabled variant="switch">Beta</CossMenuCheckboxItem>
        </>
      ),
      effect: (h, menu) => [
        MenuCheckboxItem(h, menu, { value: "auto-save", variant: "switch" }).children("Auto save"),
        MenuCheckboxItem(h, menu, { value: "notifications", variant: "switch", class: "font-bold" }).children("Notifications"),
        MenuCheckboxItem(h, menu, { value: "dark-mode", variant: "switch" }).children("Dark mode"),
        MenuCheckboxItem(h, menu, { value: "beta", variant: "switch" }).children("Beta")
      ]
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("links, items with an inset and classes", async () => {
    const result = await openMenu({
      items: [
        { value: "docs", label: "Docs" },
        { value: "particles", label: "Particles" },
        { value: "delete-link", label: "Delete" },
        { value: "edit", label: "Edit" },
        { value: "profile", label: "Profile" },
        { value: "more", label: "More", disabled: true }
      ],
      popup: { align: "start" },
      props: { align: "start" },
      reference: (
        <>
          <CossMenuLinkItem href="#docs">Docs</CossMenuLinkItem>
          <CossMenuLinkItem className="italic" inset render={<a href="#particles" />}>Particles</CossMenuLinkItem>
          <CossMenuLinkItem href="#delete" variant="destructive">Delete</CossMenuLinkItem>
          <CossMenuSeparator className="mx-0" />
          <CossMenuGroup className="pt-1">
            <CossMenuGroupLabel className="uppercase" inset>Account</CossMenuGroupLabel>
            <CossMenuItem>
              <CossTrashIcon aria-hidden="true" />
              Edit
            </CossMenuItem>
            <CossMenuItem className="font-bold" inset>
              Profile
              <CossMenuShortcut className="tracking-normal">⌘P</CossMenuShortcut>
            </CossMenuItem>
          </CossMenuGroup>
          <CossMenuSub open={false}>
            <CossMenuSubTrigger className="font-bold" disabled inset>More</CossMenuSubTrigger>
          </CossMenuSub>
        </>
      ),
      // The disabled submenu trigger is disabled in the menu's `items`.
      effect: (h, menu) => [
        MenuLinkItem(h, menu, { value: "docs", href: "#docs" }).children("Docs"),
        MenuLinkItem(h, menu, {
          value: "particles",
          class: "italic",
          href: "#particles",
          inset: true
        }).children("Particles"),
        MenuLinkItem(h, menu, { value: "delete-link", href: "#delete", variant: "destructive" }).children("Delete"),
        MenuSeparator(h, menu, { class: "mx-0" }),
        MenuGroup(h, menu, { class: "pt-1", group: "account" }).children(
          MenuGroupLabel(h, menu, { class: "uppercase", group: "account", inset: true }).children("Account"),
          MenuItem(h, menu, { value: "edit" }).children(TrashIcon(h), "Edit"),
          MenuItem(h, menu, { value: "profile", class: "font-bold", inset: true }).children(
            "Profile",
            MenuShortcut(h, { class: "tracking-normal" }).children("⌘P")
          )
        ),
        Menu(h, {
          props: { open: false, items: [], parentItem: "more", ...menuSubDefaults },
          onEmit: ignore,
          view: (submenu) =>
            MenuSubTrigger(h, menu, submenu, { value: "more", class: "font-bold", inset: true }).children("More")
        })
      ]
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("inset={false}, which indents as `inset` does", async () => {
    const result = await openMenu({
      items: [
        { value: "profile", label: "Profile" },
        { value: "docs", label: "Docs" },
        { value: "more", label: "More" }
      ],
      reference: (
        <CossMenuGroup>
          <CossMenuGroupLabel inset={false}>Account</CossMenuGroupLabel>
          <CossMenuItem inset={false}>Profile</CossMenuItem>
          <CossMenuLinkItem href="#docs" inset={false}>Docs</CossMenuLinkItem>
          <CossMenuSub open={false}>
            <CossMenuSubTrigger inset={false}>More</CossMenuSubTrigger>
          </CossMenuSub>
        </CossMenuGroup>
      ),
      effect: (h, menu) =>
        [MenuGroup(h, menu, { group: "account" }).children(
          MenuGroupLabel(h, menu, { group: "account", inset: false }).children("Account"),
          MenuItem(h, menu, { value: "profile", inset: false }).children("Profile"),
          MenuLinkItem(h, menu, { value: "docs", href: "#docs", inset: false }).children("Docs"),
          Menu(h, {
            props: { open: false, items: [], parentItem: "more", ...menuSubDefaults },
            onEmit: ignore,
            view: (submenu) => MenuSubTrigger(h, menu, submenu, { value: "more", inset: false }).children("More")
          })
        )]
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // The mouse over the item whose text starts with `label`. The submenu is held closed on both sides: resting on its
  // item would open it after a delay.
  const highlighted = async (label: string) => {
    await page.viewport(1280, 1400)
    return openMenu({
      ...player,
      interact: async (body) => {
        const items = Array.from(body.querySelectorAll("[data-slot=menu-popup] [role^=menuitem]"))
        // The mouse has to move: an item that appears under a still pointer isn't hovered.
        await userEvent.hover(items.find((item) => item.textContent?.startsWith("Previous") === true)!)
        await userEvent.hover(items.find((item) => item.textContent?.startsWith(label) === true)!)
        await vi.waitFor(() => expect(body.querySelector("[data-highlighted]")?.textContent).toContain(label))
      }
    })
  }

  it("the highlighted item", async () => {
    const result = await highlighted("Next")
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[4]: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the highlighted checkbox item", async () => {
    const result = await highlighted("Repeat")
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[2]: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the highlighted switch", async () => {
    const result = await highlighted("Auto save")
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[4]: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the highlighted radio item", async () => {
    const result = await highlighted("Artist")
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[1]: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the highlighted submenu trigger", async () => {
    const result = await highlighted("Add to Playlist")
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the highlighted destructive item", async () => {
    const result = await highlighted("Delete")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the highlighted item and the destructive one, dark", async () => {
    document.documentElement.classList.add("dark")
    const next = await highlighted("Next")
    expect(next.pixels).toEqual([])
    // No item draws an outline, as above.
    expect(next.rendered).toEqual([
      "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[4]: outline-width \"1px\" is \"3px\""
    ])
    const destructive = await highlighted("Delete")
    expect(destructive.pixels).toEqual([])
    expect(destructive.rendered).toEqual([])
  })

  it("two levels of submenus", async () => {
    const result = await nestedMenu()
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup: outline-width "3px" is "1px"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
  })

  const submenu = (
    align: "start" | "center" | "end",
    offsets: { readonly alignOffset?: number; readonly sideOffset?: number },
    props: { readonly alignOffset?: number; readonly sideOffset?: number } = offsets
  ) =>
    openMenu({
      items: [{ value: "more", label: "More" }],
      reference: (
        <CossMenuSub open>
          <CossMenuSubTrigger>More</CossMenuSubTrigger>
          <CossMenuSubPopup align={align} {...offsets}>
            <CossMenuItem>Jazz</CossMenuItem>
            <CossMenuItem>Rock</CossMenuItem>
            <CossMenuItem>Pop</CossMenuItem>
          </CossMenuSubPopup>
        </CossMenuSub>
      ),
      effect: (h, menu) => [
        Menu(h, {
          props: { open: true, items: playlists, parentItem: "more", ...menuSubDefaults, align, ...props },
          onEmit: ignore,
          view: (submenu) =>
            h.div.children(
              MenuSubTrigger(h, menu, submenu, { value: "more" }).children("More"),
              MenuSubPopup(h, submenu).children(
                playlists.map(({ label, value }) => MenuItem(h, submenu, { value }).children(label))
              )
            )
        })
      ]
    })

  it("a submenu aligned to the center", async () => {
    // coss drops its -5px `alignOffset` when a submenu is centred.
    const result = await submenu("center", {}, { alignOffset: 0 })
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup: outline-width "3px" is "1px"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("a submenu aligned to the end", async () => {
    const result = await submenu("end", {})
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup: outline-width "3px" is "1px"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("a submenu, right to left", async () => {
    document.documentElement.dir = "rtl"
    const result = await submenu("start", {})
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup: outline-width "3px" is "1px"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("a submenu with offsets", async () => {
    const result = await submenu("start", { alignOffset: 3, sideOffset: 6 })
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup: outline-width "3px" is "1px"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the DropdownMenu names", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossDropdownMenu open>
            <CossDropdownMenuTrigger render={<CossButton variant="outline" />}>Open menu</CossDropdownMenuTrigger>
            <CossDropdownMenuContent align="start">
              <CossDropdownMenuGroup>
                <CossDropdownMenuLabel>View</CossDropdownMenuLabel>
                <CossDropdownMenuItem>
                  Zoom in<CossDropdownMenuShortcut>⌘+</CossDropdownMenuShortcut>
                </CossDropdownMenuItem>
              </CossDropdownMenuGroup>
              <CossDropdownMenuSeparator />
              <CossDropdownMenuCheckboxItem checked>Rulers</CossDropdownMenuCheckboxItem>
              <CossDropdownMenuRadioGroup value="light">
                <CossDropdownMenuRadioItem value="light">Light</CossDropdownMenuRadioItem>
              </CossDropdownMenuRadioGroup>
              <CossDropdownMenuSub>
                <CossDropdownMenuSubTrigger>More</CossDropdownMenuSubTrigger>
                <CossDropdownMenuSubContent>
                  <CossDropdownMenuItem>Jazz</CossDropdownMenuItem>
                </CossDropdownMenuSubContent>
              </CossDropdownMenuSub>
            </CossDropdownMenuContent>
          </CossDropdownMenu>
        </div>
      ),
      effect: (h) =>
        Menu(h, {
          props: {
            open: true,
            items: [
              { value: "zoom", label: "Zoom in" },
              { value: "rulers", label: "Rulers", checked: true },
              { value: "light", label: "Light", checked: true },
              { value: "more", label: "More" }
            ],
            ...menuDefaults,
            align: "start"
          },
          onEmit: ignore,
          view: (menu) =>
            h.div.class(frame).children(
              Button(h, { element: DropdownMenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
              DropdownMenuContent(h, menu).children(
                DropdownMenuGroup(h, menu, { group: "view" }).children(
                  DropdownMenuLabel(h, menu, { group: "view" }).children("View"),
                  DropdownMenuItem(h, menu, { value: "zoom" }).children("Zoom in", DropdownMenuShortcut(h).children("⌘+"))
                ),
                DropdownMenuSeparator(h, menu),
                DropdownMenuCheckboxItem(h, menu, { value: "rulers" }).children("Rulers"),
                DropdownMenuRadioGroup(h, menu).children(
                  DropdownMenuRadioItem(h, menu, { value: "light" }).children("Light")
                ),
                Menu(h, {
                  props: { open: false, items: playlists, parentItem: "more", ...menuSubDefaults },
                  onEmit: ignore,
                  view: (submenu) =>
                    h.div.children(
                      DropdownMenuSubTrigger(h, menu, submenu, { value: "more" }).children("More"),
                      DropdownMenuSubContent(h, submenu).children(
                        DropdownMenuItem(h, submenu, { value: "jazz" }).children("Jazz")
                      )
                    )
                })
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  const insideStyledAncestor = () =>
    parity({
      reference: (
        <div className={styledAncestor}>
          <div className={frame}>
            <CossMenu open>
              <CossMenuTrigger className="size-9">+</CossMenuTrigger>
              <CossMenuPopup className="w-56">
                Plain text
                <CossMenuGroup>
                  <CossMenuGroupLabel>Edit</CossMenuGroupLabel>
                  <CossMenuItem>Copy<CossMenuShortcut>⌘C</CossMenuShortcut></CossMenuItem>
                </CossMenuGroup>
                <CossMenuCheckboxItem checked>Rulers</CossMenuCheckboxItem>
                <CossMenuCheckboxItem checked variant="switch">Grid</CossMenuCheckboxItem>
                <CossMenuSub open>
                  <CossMenuSubTrigger>Add to Playlist</CossMenuSubTrigger>
                  <CossMenuSubPopup>
                    Plain text
                    <CossMenuItem>Jazz</CossMenuItem>
                  </CossMenuSubPopup>
                </CossMenuSub>
              </CossMenuPopup>
            </CossMenu>
          </div>
        </div>
      ),
      effect: (h) =>
        Menu(h, {
          props: {
            open: true,
            items: [
              { value: "copy", label: "Copy" },
              { value: "rulers", label: "Rulers", checked: true },
              { value: "grid", label: "Grid", checked: true },
              { value: "playlist", label: "Add to Playlist" }
            ],
            ...menuDefaults
          },
          onEmit: ignore,
          view: (menu) =>
            h.div.class(styledAncestor).children(
              h.div.class(frame).children(
                MenuTrigger(h, menu, { class: "size-9" }).children("+"),
                MenuPopup(h, menu, { class: "w-56" }).children(
                  "Plain text",
                  MenuGroup(h, menu, { group: "edit" }).children(
                    MenuGroupLabel(h, menu, { group: "edit" }).children("Edit"),
                    MenuItem(h, menu, { value: "copy" }).children("Copy", MenuShortcut(h).children("⌘C"))
                  ),
                  MenuCheckboxItem(h, menu, { value: "rulers" }).children("Rulers"),
                  MenuCheckboxItem(h, menu, { value: "grid", variant: "switch" }).children("Grid"),
                  Menu(h, {
                    props: { open: true, items: playlists, parentItem: "playlist", ...menuSubDefaults },
                    onEmit: ignore,
                    view: (submenu) =>
                      h.div.children(
                        MenuSubTrigger(h, menu, submenu, { value: "playlist" }).children("Add to Playlist"),
                        MenuSubPopup(h, submenu).children(
                          "Plain text",
                          MenuItem(h, submenu, { value: "jazz" }).children("Jazz")
                        )
                      )
                  })
                )
              )
            )
        }),
      interact: async (body) => {
        await userEvent.hover(body.querySelector("[data-slot=menu-item]")!)
        await vi.waitFor(() =>
          expect(body.querySelector("[data-slot=menu-item]")!.hasAttribute("data-highlighted")).toBe(true)
        )
      }
    })

  // The popup has no colour class: text that isn't an item's or a label's is drawn in what the popup inherits.
  it("in text styled another way, light: neither popup takes any of it", async () => {
    const result = await insideStyledAncestor()
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-group > menu-item: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("in text styled another way, dark: neither popup takes any of it", async () => {
    document.documentElement.classList.add("dark")
    const result = await insideStyledAncestor()
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-group > menu-item: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("a row's menu, in a table cell aligned to the right", async () => {
    const result = await parity({
      reference: (
        <CossTable>
          <CossTableHeader>
            <CossTableRow>
              <CossTableHead>Member</CossTableHead>
              <CossTableHead className="text-right">Actions</CossTableHead>
            </CossTableRow>
          </CossTableHeader>
          <CossTableBody>
            <CossTableRow>
              <CossTableCell>Grace</CossTableCell>
              <CossTableCell className="text-right">
                <CossMenu open>
                  <CossMenuTrigger render={<CossButton variant="outline" />}>Open menu</CossMenuTrigger>
                  <CossMenuPopup align="end">{profile.reference}</CossMenuPopup>
                </CossMenu>
              </CossTableCell>
            </CossTableRow>
          </CossTableBody>
        </CossTable>
      ),
      effect: (h) =>
        Table(h).children(
          TableHeader(h).children(
            TableRow(h).children(TableHead(h).children("Member"), TableHead(h, { class: "text-right" }).children("Actions"))
          ),
          TableBody(h).children(
            TableRow(h).children(
              TableCell(h).children("Grace"),
              Menu(h, {
                props: { open: true, items: profile.items, ...menuDefaults, align: "end" },
                onEmit: ignore,
                view: (menu) =>
                  TableCell(h, { class: "text-right" }).children(
                    Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
                    MenuPopup(h, menu).children(profile.effect(h, menu))
                  )
              })
            )
          )
        )
    })
    expect(result.pixels).toEqual([])
    // Only a table reads these three, and the popup holds none.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup: border-collapse "separate" is "collapse"",
        "div[2] > menu-positioner > menu-popup: caption-side "top" is "bottom"",
        "div[2] > menu-positioner > menu-popup: -webkit-border-horizontal-spacing, -webkit-border-vertical-spacing "0px" is "2px"",
      ]
    `)
  })
})
