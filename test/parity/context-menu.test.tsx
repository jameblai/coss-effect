import { DirectionProvider as CossDirectionProvider } from "@base-ui/react/direction-provider"
import {
  ContextMenu as CossContextMenu,
  ContextMenuCheckboxItem as CossContextMenuCheckboxItem,
  ContextMenuGroup as CossContextMenuGroup,
  ContextMenuGroupLabel as CossContextMenuGroupLabel,
  ContextMenuItem as CossContextMenuItem,
  ContextMenuLinkItem as CossContextMenuLinkItem,
  ContextMenuPopup as CossContextMenuPopup,
  ContextMenuRadioGroup as CossContextMenuRadioGroup,
  ContextMenuRadioItem as CossContextMenuRadioItem,
  ContextMenuSeparator as CossContextMenuSeparator,
  ContextMenuShortcut as CossContextMenuShortcut,
  ContextMenuSub as CossContextMenuSub,
  ContextMenuSubPopup as CossContextMenuSubPopup,
  ContextMenuSubTrigger as CossContextMenuSubTrigger,
  ContextMenuTrigger as CossContextMenuTrigger
} from "@coss/ui/components/context-menu"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { ContextMenu, type ContextMenuProps, Menu, type MenuItem as KitMenuItem } from "effect/ui/kit"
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
import {
  ContextMenuCheckboxItem,
  contextMenuDefaults,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuLinkItem,
  type ContextMenuParts,
  ContextMenuPopup,
  type ContextMenuPopupOptions,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  contextMenuSubDefaults,
  ContextMenuSubPopup,
  ContextMenuSubTrigger,
  ContextMenuTrigger
} from "#ui/context-menu"
import { parity } from "../support/parity.tsx"

type H = Html.H<never>

const rootIgnore = {
  Highlighted: () => undefined,
  Picked: () => undefined,
  RequestedClose: () => undefined,
  RequestedOpen: () => undefined,
  Settled: () => undefined
}
const ignore = { ...rootIgnore, RequestedQuery: () => undefined }

// The text around the trigger, as in a styled heading, cell or addon. The kit draws the popup there: none of it may reach it.
const styledAncestor =
  "font-mono text-xl text-red-600 font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

// The area sits in the middle of a tall box, so the popup fits on every side of the pointer.
const frame = "flex h-[36rem] items-center justify-center"
const area =
  "flex h-32 w-full max-w-sm items-center justify-center rounded-lg border border-dashed text-muted-foreground text-sm"

// A right click in the middle of the area. The Effect side is drawn open, and follows the click to its point.
const rightClick = async (body: HTMLElement) => {
  const trigger = body.querySelector("[data-slot=context-menu-trigger]")!
  const box = trigger.getBoundingClientRect()
  const point = { x: Math.round(box.left + box.width / 2), y: Math.round(box.top + box.height / 2) }
  trigger.dispatchEvent(
    new PointerEvent("contextmenu", {
      bubbles: true,
      button: 2,
      cancelable: true,
      clientX: point.x,
      clientY: point.y,
      pointerType: "mouse"
    })
  )
  // Both place a popup a frame after it opens or its anchor moves: beside the point, or over it for want of room.
  await vi.waitFor(() => {
    const popup = body.querySelector("[data-slot=context-menu-popup]")!.getBoundingClientRect()
    expect(Math.max(popup.left - point.x, point.x - popup.right)).toBeLessThan(20)
    expect(Math.max(popup.top - point.y, point.y - popup.bottom)).toBeLessThan(20)
  })
}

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
  readonly effect: (h: H, menu: ContextMenuParts) => View.Children<never>
  /** coss's `ContextMenuPopup` props. */
  readonly popup?: Record<string, unknown>
  /** The kit's props, beside `open`, `items` and `contextMenuDefaults`. */
  readonly props?: Partial<ContextMenuProps>
  readonly options?: ContextMenuPopupOptions<never>
  /** Attributes of the popup, on both sides. */
  readonly attrs?: Readonly<Record<string, string>>
  readonly interact?: (body: HTMLElement) => Promise<void>
}

/** The menu of a dashed area, open at the pointer, as every coss example draws it. */
const openMenu = (c: Case) =>
  parity({
    reference: (
      <CossDirectionProvider direction={document.documentElement.dir === "rtl" ? "rtl" : "ltr"}>
        <div className={frame}>
          <CossContextMenu>
            <CossContextMenuTrigger className={area}>Right click here</CossContextMenuTrigger>
            <CossContextMenuPopup {...c.popup} {...c.attrs}>{c.reference}</CossContextMenuPopup>
          </CossContextMenu>
        </div>
      </CossDirectionProvider>
    ),
    effect: (h) =>
      ContextMenu(h, {
        props: { open: true, items: c.items, ...contextMenuDefaults, ...c.props },
        onEmit: rootIgnore,
        view: (menu) =>
          h.div.class(frame).children(
            ContextMenuTrigger(h, menu, { class: area }).children("Right click here"),
            ContextMenuPopup(h, menu, { ...c.options, element: h.div.attrs(c.attrs ?? {}) }).children(c.effect(h, menu))
          )
      }),
    interact: c.interact ?? rightClick
  })

const profile = {
  items: [
    { value: "profile", label: "Profile" },
    { value: "settings", label: "Settings" },
    { value: "log-out", label: "Log out" }
  ],
  reference: (
    <>
      <CossContextMenuItem closeOnClick>Profile</CossContextMenuItem>
      <CossContextMenuItem closeOnClick>Settings</CossContextMenuItem>
      <CossContextMenuItem closeOnClick>Log out</CossContextMenuItem>
    </>
  ),
  effect: (h: H, menu: ContextMenuParts) => [
    ContextMenuItem(h, menu, { value: "profile" }).children("Profile"),
    ContextMenuItem(h, menu, { value: "settings" }).children("Settings"),
    ContextMenuItem(h, menu, { value: "log-out" }).children("Log out")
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
        <CossContextMenu>
          <CossContextMenuTrigger className={area}>Right click here</CossContextMenuTrigger>
          <CossContextMenuPopup className="w-40">
            <CossContextMenuItem>Item one</CossContextMenuItem>
            <CossContextMenuItem>Item two</CossContextMenuItem>
            <CossContextMenuSub open>
              <CossContextMenuSubTrigger>Add to Playlist</CossContextMenuSubTrigger>
              <CossContextMenuSubPopup>
                <CossContextMenuItem>Jazz</CossContextMenuItem>
                <CossContextMenuItem>Pop</CossContextMenuItem>
                <CossContextMenuSub open>
                  <CossContextMenuSubTrigger>Rock</CossContextMenuSubTrigger>
                  <CossContextMenuSubPopup className="w-40">
                    <CossContextMenuItem>Hard Rock</CossContextMenuItem>
                    <CossContextMenuItem>Soft Rock</CossContextMenuItem>
                    <CossContextMenuSeparator />
                    <CossContextMenuItem>Metal</CossContextMenuItem>
                  </CossContextMenuSubPopup>
                </CossContextMenuSub>
              </CossContextMenuSubPopup>
            </CossContextMenuSub>
          </CossContextMenuPopup>
        </CossContextMenu>
      </div>
    ),
    interact: rightClick,
    effect: (h) =>
      ContextMenu(h, {
        props: {
          open: true,
          items: [
            { value: "one", label: "Item one" },
            { value: "playlist", label: "Add to Playlist" },
            { value: "two", label: "Item two" }
          ],
          ...contextMenuDefaults
        },
        onEmit: rootIgnore,
        view: (menu) =>
          h.div.class(frame).children(
            ContextMenuTrigger(h, menu, { class: area }).children("Right click here"),
            ContextMenuPopup(h, menu, { class: "w-40" }).children(
              ContextMenuItem(h, menu, { value: "one" }).children("Item one"),
              ContextMenuItem(h, menu, { value: "two" }).children("Item two"),
              Menu(h, {
                props: { open: true, items: playlists, parentItem: "playlist", ...contextMenuSubDefaults },
                onEmit: ignore,
                view: (playlist) =>
                  h.div.children(
                    ContextMenuSubTrigger(h, menu, playlist, { value: "playlist" }).children("Add to Playlist"),
                    ContextMenuSubPopup(h, playlist).children(
                      ContextMenuItem(h, playlist, { value: "jazz" }).children("Jazz"),
                      ContextMenuItem(h, playlist, { value: "pop" }).children("Pop"),
                      Menu(h, {
                        props: { open: true, items: rock, parentItem: "rock", ...contextMenuSubDefaults },
                        onEmit: ignore,
                        view: (genre) =>
                          h.div.children(
                            ContextMenuSubTrigger(h, playlist, genre, { value: "rock" }).children("Rock"),
                            ContextMenuSubPopup(h, genre, { class: "w-40" })
                              .children(
                                ContextMenuItem(h, genre, { value: "hard-rock" }).children("Hard Rock"),
                                ContextMenuItem(h, genre, { value: "soft-rock" }).children("Soft Rock"),
                                ContextMenuSeparator(h, genre),
                                ContextMenuItem(h, genre, { value: "metal" }).children("Metal")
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

describe("context-menu", () => {
  afterEach(async () => {
    document.documentElement.removeAttribute("dir")
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("closed: the area alone", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossContextMenu>
            <CossContextMenuTrigger className={area}>Right click here</CossContextMenuTrigger>
            <CossContextMenuPopup>{profile.reference}</CossContextMenuPopup>
          </CossContextMenu>
        </div>
      ),
      effect: (h) =>
        ContextMenu(h, {
          props: { open: false, items: profile.items, ...contextMenuDefaults },
          onEmit: rootIgnore,
          view: (menu) =>
            h.div.class(frame).children(
              ContextMenuTrigger(h, menu, { class: area }).children("Right click here"),
              ContextMenuPopup(h, menu).children(profile.effect(h, menu))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open below the pointer by default", async () => {
    const result = await openMenu(profile)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("with offsets and a width of its own", async () => {
    const result = await openMenu({
      ...profile,
      popup: { align: "start", alignOffset: 6, className: "w-56", sideOffset: 10 },
      props: { align: "start", alignOffset: 6, sideOffset: 10 },
      options: { class: "w-56" }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // The kit centres the popup by its width in whole pixels, so one 129.4px wide lands on the pixel after the
  // reference's. No class or prop knows the fraction. It is the same popup, a pixel aside, and so is all in it.
  it("centred, as wide as a fraction of a pixel: a pixel to the right", async () => {
    const result = await openMenu({ ...profile, popup: { className: "w-[129.4px]" }, options: { class: "w-[129.4px]" } })
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup: --transform-origin "64.50000000000004px -4px" is "64.5px -4px"",
        "div[2] > context-menu-positioner > context-menu-popup: box 575,292 129.39×94 is 576,292 129.39×94",
        "div[2] > context-menu-positioner > context-menu-popup > div: box 576,293 127.39×92 is 577,293 127.39×92",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: box 580,297 119.39×28 is 581,297 119.39×28",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: box 580,325 119.39×28 is 581,325 119.39×28",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[3]: box 580,353 119.39×28 is 581,353 119.39×28",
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
        <CossContextMenuGroup>
          <CossContextMenuGroupLabel>Playback</CossContextMenuGroupLabel>
          <CossContextMenuItem>
            <CossPlayIcon aria-hidden="true" />
            Play
            <CossContextMenuShortcut>⌘P</CossContextMenuShortcut>
          </CossContextMenuItem>
          <CossContextMenuItem disabled>
            <CossPauseIcon aria-hidden="true" />
            Pause
            <CossContextMenuShortcut>⇧⌘P</CossContextMenuShortcut>
          </CossContextMenuItem>
          <CossContextMenuItem>
            <CossSkipBackIcon aria-hidden="true" />
            Previous
            <CossContextMenuShortcut>⌘[</CossContextMenuShortcut>
          </CossContextMenuItem>
          <CossContextMenuItem>
            <CossSkipForwardIcon aria-hidden="true" />
            Next
            <CossContextMenuShortcut>⌘]</CossContextMenuShortcut>
          </CossContextMenuItem>
        </CossContextMenuGroup>
        <CossContextMenuSeparator />
        <CossContextMenuCheckboxItem>Shuffle</CossContextMenuCheckboxItem>
        <CossContextMenuCheckboxItem defaultChecked>Repeat</CossContextMenuCheckboxItem>
        <CossContextMenuCheckboxItem disabled>Enhanced Audio</CossContextMenuCheckboxItem>
        <CossContextMenuSeparator />
        <CossContextMenuGroup>
          <CossContextMenuGroupLabel>Sort by</CossContextMenuGroupLabel>
          <CossContextMenuRadioGroup defaultValue="album">
            <CossContextMenuRadioItem value="artist">Artist</CossContextMenuRadioItem>
            <CossContextMenuRadioItem value="album">Album</CossContextMenuRadioItem>
            <CossContextMenuRadioItem disabled value="title">Title</CossContextMenuRadioItem>
          </CossContextMenuRadioGroup>
        </CossContextMenuGroup>
        <CossContextMenuSeparator />
        <CossContextMenuCheckboxItem defaultChecked variant="switch">Auto save</CossContextMenuCheckboxItem>
        <CossContextMenuSeparator />
        <CossContextMenuSub open={false}>
          <CossContextMenuSubTrigger>Add to Playlist</CossContextMenuSubTrigger>
          <CossContextMenuSubPopup>
            <CossContextMenuItem>Jazz</CossContextMenuItem>
          </CossContextMenuSubPopup>
        </CossContextMenuSub>
        <CossContextMenuSeparator />
        <CossContextMenuItem variant="destructive">
          <CossTrashIcon aria-hidden="true" />
          Delete
          <CossContextMenuShortcut>⌘⌫</CossContextMenuShortcut>
        </CossContextMenuItem>
      </>
    ),
    effect: (h, menu) => [
      ContextMenuGroup(h, menu, { group: "playback" }).children(
        ContextMenuGroupLabel(h, menu, { group: "playback" }).children("Playback"),
        ContextMenuItem(h, menu, { value: "play" }).children(PlayIcon(h), "Play", ContextMenuShortcut(h).children("⌘P")),
        ContextMenuItem(h, menu, { value: "pause" }).children(PauseIcon(h), "Pause", ContextMenuShortcut(h).children("⇧⌘P")),
        ContextMenuItem(h, menu, { value: "previous" }).children(SkipBackIcon(h), "Previous", ContextMenuShortcut(h).children("⌘[")),
        ContextMenuItem(h, menu, { value: "next" }).children(SkipForwardIcon(h), "Next", ContextMenuShortcut(h).children("⌘]"))
      ),
      ContextMenuSeparator(h, menu),
      ContextMenuCheckboxItem(h, menu, { value: "shuffle" }).children("Shuffle"),
      ContextMenuCheckboxItem(h, menu, { value: "repeat" }).children("Repeat"),
      ContextMenuCheckboxItem(h, menu, { value: "enhanced" }).children("Enhanced Audio"),
      ContextMenuSeparator(h, menu),
      ContextMenuGroup(h, menu, { group: "sort" }).children(
        ContextMenuGroupLabel(h, menu, { group: "sort" }).children("Sort by"),
        ContextMenuRadioGroup(h, menu).children(
          ContextMenuRadioItem(h, menu, { value: "artist" }).children("Artist"),
          ContextMenuRadioItem(h, menu, { value: "album" }).children("Album"),
          ContextMenuRadioItem(h, menu, { value: "title" }).children("Title")
        )
      ),
      ContextMenuSeparator(h, menu),
      ContextMenuCheckboxItem(h, menu, { value: "auto-save", variant: "switch" }).children("Auto save"),
      ContextMenuSeparator(h, menu),
      Menu(h, {
        props: { open: false, items: playlists, parentItem: "playlist", ...contextMenuSubDefaults },
        onEmit: ignore,
        view: (submenu) =>
          h.div.children(
            ContextMenuSubTrigger(h, menu, submenu, { value: "playlist" }).children("Add to Playlist"),
            ContextMenuSubPopup(h, submenu).children(ContextMenuItem(h, submenu, { value: "jazz" }).children("Jazz"))
          )
      }),
      ContextMenuSeparator(h, menu),
      ContextMenuItem(h, menu, { value: "delete", variant: "destructive" }).children(
        TrashIcon(h),
        "Delete",
        ContextMenuShortcut(h).children("⌘⌫")
      )
    ]
  }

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

  it("every kind of item", async () => {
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
        "div[2] > context-menu-positioner > context-menu-popup: --transform-origin "77.99999999999996px -4px" is "78px -4px"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item > context-menu-shortcut: --transform-origin "77.99999999999996px -4px" is "78px -4px"",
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
          <CossContextMenuCheckboxItem checked variant="switch">Auto save</CossContextMenuCheckboxItem>
          <CossContextMenuCheckboxItem className="font-bold" variant="switch">Notifications</CossContextMenuCheckboxItem>
          <CossContextMenuCheckboxItem checked disabled variant="switch">Dark mode</CossContextMenuCheckboxItem>
          <CossContextMenuCheckboxItem disabled variant="switch">Beta</CossContextMenuCheckboxItem>
        </>
      ),
      effect: (h, menu) => [
        ContextMenuCheckboxItem(h, menu, { value: "auto-save", variant: "switch" }).children("Auto save"),
        ContextMenuCheckboxItem(h, menu, { value: "notifications", variant: "switch", class: "font-bold" }).children("Notifications"),
        ContextMenuCheckboxItem(h, menu, { value: "dark-mode", variant: "switch" }).children("Dark mode"),
        ContextMenuCheckboxItem(h, menu, { value: "beta", variant: "switch" }).children("Beta")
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
          <CossContextMenuLinkItem href="#docs">Docs</CossContextMenuLinkItem>
          <CossContextMenuLinkItem className="italic" inset render={<a href="#particles" />}>Particles</CossContextMenuLinkItem>
          <CossContextMenuLinkItem href="#delete" variant="destructive">Delete</CossContextMenuLinkItem>
          <CossContextMenuSeparator className="mx-0" />
          <CossContextMenuGroup className="pt-1">
            <CossContextMenuGroupLabel className="uppercase" inset>Account</CossContextMenuGroupLabel>
            <CossContextMenuItem>
              <CossTrashIcon aria-hidden="true" />
              Edit
            </CossContextMenuItem>
            <CossContextMenuItem className="font-bold" inset>
              Profile
              <CossContextMenuShortcut className="tracking-normal">⌘P</CossContextMenuShortcut>
            </CossContextMenuItem>
          </CossContextMenuGroup>
          <CossContextMenuSub open={false}>
            <CossContextMenuSubTrigger className="font-bold" disabled inset>More</CossContextMenuSubTrigger>
          </CossContextMenuSub>
        </>
      ),
      // The disabled submenu trigger is disabled in the menu's `items`.
      effect: (h, menu) => [
        ContextMenuLinkItem(h, menu, { value: "docs", href: "#docs" }).children("Docs"),
        ContextMenuLinkItem(h, menu, {
          value: "particles",
          class: "italic",
          href: "#particles",
          inset: true
        }).children("Particles"),
        ContextMenuLinkItem(h, menu, { value: "delete-link", href: "#delete", variant: "destructive" }).children("Delete"),
        ContextMenuSeparator(h, menu, { class: "mx-0" }),
        ContextMenuGroup(h, menu, { class: "pt-1", group: "account" }).children(
          ContextMenuGroupLabel(h, menu, { class: "uppercase", group: "account", inset: true }).children("Account"),
          ContextMenuItem(h, menu, { value: "edit" }).children(TrashIcon(h), "Edit"),
          ContextMenuItem(h, menu, { value: "profile", class: "font-bold", inset: true }).children(
            "Profile",
            ContextMenuShortcut(h, { class: "tracking-normal" }).children("⌘P")
          )
        ),
        Menu(h, {
          props: { open: false, items: [], parentItem: "more", ...contextMenuSubDefaults },
          onEmit: ignore,
          view: (submenu) =>
            ContextMenuSubTrigger(h, menu, submenu, { value: "more", class: "font-bold", inset: true }).children("More")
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
        <CossContextMenuGroup>
          <CossContextMenuGroupLabel inset={false}>Account</CossContextMenuGroupLabel>
          <CossContextMenuItem inset={false}>Profile</CossContextMenuItem>
          <CossContextMenuLinkItem href="#docs" inset={false}>Docs</CossContextMenuLinkItem>
          <CossContextMenuSub open={false}>
            <CossContextMenuSubTrigger inset={false}>More</CossContextMenuSubTrigger>
          </CossContextMenuSub>
        </CossContextMenuGroup>
      ),
      effect: (h, menu) =>
        [ContextMenuGroup(h, menu, { group: "account" }).children(
          ContextMenuGroupLabel(h, menu, { group: "account", inset: false }).children("Account"),
          ContextMenuItem(h, menu, { value: "profile", inset: false }).children("Profile"),
          ContextMenuLinkItem(h, menu, { value: "docs", href: "#docs", inset: false }).children("Docs"),
          Menu(h, {
            props: { open: false, items: [], parentItem: "more", ...contextMenuSubDefaults },
            onEmit: ignore,
            view: (submenu) => ContextMenuSubTrigger(h, menu, submenu, { value: "more", inset: false }).children("More")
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
        await rightClick(body)
        const items = Array.from(body.querySelectorAll("[data-slot=context-menu-popup] [role^=menuitem]"))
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
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[4]: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the highlighted checkbox item", async () => {
    const result = await highlighted("Repeat")
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[2]: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the highlighted switch", async () => {
    const result = await highlighted("Auto save")
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[4]: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the highlighted radio item", async () => {
    const result = await highlighted("Artist")
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[1]: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("the highlighted submenu trigger", async () => {
    const result = await highlighted("Add to Playlist")
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: outline-width "1px" is "3px"",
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
      "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[4]: outline-width \"1px\" is \"3px\""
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
        "div[2] > context-menu-positioner > context-menu-popup: outline-width "3px" is "1px"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: outline-width "1px" is "3px"",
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
        <CossContextMenuSub open>
          <CossContextMenuSubTrigger>More</CossContextMenuSubTrigger>
          <CossContextMenuSubPopup align={align} {...offsets}>
            <CossContextMenuItem>Jazz</CossContextMenuItem>
            <CossContextMenuItem>Rock</CossContextMenuItem>
            <CossContextMenuItem>Pop</CossContextMenuItem>
          </CossContextMenuSubPopup>
        </CossContextMenuSub>
      ),
      effect: (h, menu) => [
        Menu(h, {
          props: { open: true, items: playlists, parentItem: "more", ...contextMenuSubDefaults, align, ...props },
          onEmit: ignore,
          view: (submenu) =>
            h.div.children(
              ContextMenuSubTrigger(h, menu, submenu, { value: "more" }).children("More"),
              ContextMenuSubPopup(h, submenu).children(
                playlists.map(({ label, value }) => ContextMenuItem(h, submenu, { value }).children(label))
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
        "div[2] > context-menu-positioner > context-menu-popup: outline-width "3px" is "1px"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("a submenu aligned to the end", async () => {
    const result = await submenu("end", {})
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup: outline-width "3px" is "1px"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: outline-width "1px" is "3px"",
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
        "div[2] > context-menu-positioner > context-menu-popup: outline-width "3px" is "1px"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
  })

  it("a submenu with offsets", async () => {
    const result = await submenu("start", { alignOffset: 3, sideOffset: 6 })
    expect(result.pixels).toEqual([])
    // No item draws an outline (`outline-style: none`): its width says which element the browser counts as `:focus-visible`.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup: outline-width "3px" is "1px"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
  })

  const insideStyledAncestor = () =>
    parity({
      reference: (
        <div className={styledAncestor}>
        <div className={frame}>
          <CossContextMenu>
            <CossContextMenuTrigger className={area}>Right click here</CossContextMenuTrigger>
            <CossContextMenuPopup className="w-56">
              Plain text
              <CossContextMenuItem>Copy<CossContextMenuShortcut>⌘C</CossContextMenuShortcut></CossContextMenuItem>
              <CossContextMenuCheckboxItem checked>Rulers</CossContextMenuCheckboxItem>
              <CossContextMenuSub open>
                <CossContextMenuSubTrigger>Add to Playlist</CossContextMenuSubTrigger>
                <CossContextMenuSubPopup>
                  Plain text
                  <CossContextMenuItem>Jazz</CossContextMenuItem>
                </CossContextMenuSubPopup>
              </CossContextMenuSub>
            </CossContextMenuPopup>
          </CossContextMenu>
        </div>
        </div>
      ),
      effect: (h) =>
        ContextMenu(h, {
          props: {
            open: true,
            items: [
              { value: "copy", label: "Copy" },
              { value: "rulers", label: "Rulers", checked: true },
              { value: "playlist", label: "Add to Playlist" }
            ],
            ...contextMenuDefaults
          },
          onEmit: rootIgnore,
          view: (menu) =>
            h.div.class(styledAncestor).children(
              h.div.class(frame).children(
                ContextMenuTrigger(h, menu, { class: area }).children("Right click here"),
                ContextMenuPopup(h, menu, { class: "w-56" }).children(
                  "Plain text",
                  ContextMenuItem(h, menu, { value: "copy" }).children("Copy", ContextMenuShortcut(h).children("⌘C")),
                  ContextMenuCheckboxItem(h, menu, { value: "rulers" }).children("Rulers"),
                  Menu(h, {
                    props: { open: true, items: playlists, parentItem: "playlist", ...contextMenuSubDefaults },
                    onEmit: ignore,
                    view: (submenu) =>
                      h.div.children(
                        ContextMenuSubTrigger(h, menu, submenu, { value: "playlist" }).children("Add to Playlist"),
                        ContextMenuSubPopup(h, submenu).children(
                          "Plain text",
                          ContextMenuItem(h, submenu, { value: "jazz" }).children("Jazz")
                        )
                      )
                  })
                )
              )
            )
        }),
      interact: async (body) => {
        await rightClick(body)
        await userEvent.hover(body.querySelector("[data-slot=context-menu-item]")!)
        await vi.waitFor(() =>
          expect(body.querySelector("[data-slot=context-menu-item]")!.hasAttribute("data-highlighted")).toBe(true)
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
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item: outline-width "1px" is "3px"",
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
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item: outline-width "1px" is "3px"",
      ]
    `)
  })
})
