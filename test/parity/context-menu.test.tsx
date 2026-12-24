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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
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
import { parity, type ParityOptions } from "../support/parity.tsx"

type H = Html.H<never>

const rootIgnore = {
  Highlighted: () => undefined,
  Picked: () => undefined,
  RequestedClose: () => undefined,
  RequestedOpen: () => undefined,
  Settled: () => undefined
}
const ignore = { ...rootIgnore, RequestedQuery: () => undefined }

// The popup is drawn inside this on the Effect side alone, as in a styled heading, cell or addon: none of it may reach it.
const styledAncestor =
  "text-xl text-red-600 font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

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

// Base UI moves the positioners to portals at the end of <body>. The kit shows them in place, in the top layer.
// Hence what every open menu pins, on the positioner alone: `popover`, the reset of the look a browser gives a
// popover, `overlay`, and placement by `left` and `top` where Base UI writes a `transform`. The popup's box is equal.
// `data-menu-*` is the kit's own bookkeeping, and the kit hides the area from assistive technology while the menu
// is open. Base UI marks a menu opened by an event without a
// click count, as a right click is, `data-instant="click"`, which no coss class reads.
const scope = ["[data-slot=context-menu-trigger]", "[data-slot=context-menu-positioner]"]
const subPositioner = "[data-slot=context-menu-positioner]:has(> [data-slot=context-menu-sub-content])"
// The empty node Base UI leaves next to an open submenu's trigger, which owns the portal elsewhere in the page.
const portalMarker = "[data-slot=context-menu-sub-trigger] ~ span[aria-owns]"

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
  readonly options?: ContextMenuPopupOptions
  readonly parity?: Partial<ParityOptions>
}

/** The menu of a dashed area, open at the pointer, as every coss example draws it. */
const openMenu = (c: Case) =>
  parity({
    reference: (
      <div className={frame}>
        <CossContextMenu>
          <CossContextMenuTrigger className={area}>Right click here</CossContextMenuTrigger>
          <CossContextMenuPopup {...c.popup}>{c.reference}</CossContextMenuPopup>
        </CossContextMenu>
      </div>
    ),
    effect: (h) =>
      ContextMenu(h, {
        props: { open: true, items: c.items, ...contextMenuDefaults, ...c.props },
        onEmit: rootIgnore,
        view: (menu) =>
          h.div.class(frame).children(
            ContextMenuTrigger(h, menu, { class: area }).children("Right click here"),
            ContextMenuPopup(h, menu, c.options)?.children(c.effect(h, menu))
          )
      }),
    interact: rightClick,
    scope,
    ...c.parity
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

// A menu with a submenu open, and a submenu open in that one.
const nestedMenu = (options: Partial<ParityOptions>) =>
  parity({
    reference: (
      <div className={frame}>
        <CossContextMenu>
          <CossContextMenuTrigger className={area}>Right click here</CossContextMenuTrigger>
          <CossContextMenuPopup>
            <CossContextMenuItem>Item one</CossContextMenuItem>
            <CossContextMenuSub open>
              <CossContextMenuSubTrigger>Add to Playlist</CossContextMenuSubTrigger>
              <CossContextMenuSubPopup>
                <CossContextMenuItem>Jazz</CossContextMenuItem>
                <CossContextMenuSub open>
                  <CossContextMenuSubTrigger>Rock</CossContextMenuSubTrigger>
                  <CossContextMenuSubPopup className="w-40">
                    <CossContextMenuItem>Hard Rock</CossContextMenuItem>
                    <CossContextMenuItem>Soft Rock</CossContextMenuItem>
                    <CossContextMenuSeparator />
                    <CossContextMenuItem>Metal</CossContextMenuItem>
                  </CossContextMenuSubPopup>
                </CossContextMenuSub>
                <CossContextMenuItem>Pop</CossContextMenuItem>
              </CossContextMenuSubPopup>
            </CossContextMenuSub>
            <CossContextMenuItem>Item two</CossContextMenuItem>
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
            ContextMenuPopup(h, menu)?.children(
              ContextMenuItem(h, menu, { value: "one" }).children("Item one"),
              Menu(h, {
                props: { open: true, items: playlists, parentItem: "playlist", ...contextMenuSubDefaults },
                onEmit: ignore,
                view: (playlist) =>
                  h.div.attr("data-sub", "").children(
                    ContextMenuSubTrigger(h, menu, playlist, { value: "playlist" }).children("Add to Playlist"),
                    ContextMenuSubPopup(h, playlist)?.children(
                      ContextMenuItem(h, playlist, { value: "jazz" }).children("Jazz"),
                      Menu(h, {
                        props: { open: true, items: rock, parentItem: "rock", ...contextMenuSubDefaults },
                        onEmit: ignore,
                        view: (genre) =>
                          h.div.attr("data-sub", "").children(
                            ContextMenuSubTrigger(h, playlist, genre, { value: "rock" }).children("Rock"),
                            ContextMenuSubPopup(h, genre, { class: "w-40" })
                              ?.children(
                                ContextMenuItem(h, genre, { value: "hard-rock" }).children("Hard Rock"),
                                ContextMenuItem(h, genre, { value: "soft-rock" }).children("Soft Rock"),
                                ContextMenuSeparator(h, genre),
                                ContextMenuItem(h, genre, { value: "metal" }).children("Metal")
                              )
                          )
                      }),
                      ContextMenuItem(h, playlist, { value: "pop" }).children("Pop")
                    )
                  )
              }),
              ContextMenuItem(h, menu, { value: "two" }).children("Item two")
            )
          )
      }),
    ...options
  })

describe("context-menu", () => {
  // As coss's setup has it on <body>.
  beforeEach(() => document.documentElement.classList.add("text-foreground"))
  afterEach(async () => {
    document.documentElement.classList.remove("text-foreground")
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
              ContextMenuPopup(h, menu)?.children(profile.effect(h, menu))
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("Tab goes past the area, which shows no focus ring", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <button id="before">Before</button>
          <CossContextMenu>
            <CossContextMenuTrigger className={area}>Right click here</CossContextMenuTrigger>
          </CossContextMenu>
          <button id="after">After</button>
        </div>
      ),
      effect: (h) =>
        ContextMenu(h, {
          props: { open: false, items: profile.items, ...contextMenuDefaults },
          onEmit: rootIgnore,
          view: (menu) =>
            h.div.class(frame).children(
              h.button.id("before").children("Before"),
              ContextMenuTrigger(h, menu, { class: area }).children("Right click here"),
              h.button.id("after").children("After")
            )
        }),
      interact: async (body) => {
        body.querySelector<HTMLElement>("#before")!.focus()
        await userEvent.tab()
        expect(document.activeElement).toBe(body.querySelector("#after"))
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("closed and kept mounted: the popup is there, hidden", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossContextMenu>
            <CossContextMenuTrigger className={area}>Right click here</CossContextMenuTrigger>
            <CossContextMenuPopup portalProps={{ keepMounted: true }}>{profile.reference}</CossContextMenuPopup>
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
              ContextMenuPopup(h, menu, { portalProps: { keepMounted: true } })?.children(profile.effect(h, menu))
            )
        }),
      scope
    })
    expect(result.design).toEqual([])
    // Not displayed on either side: Base UI hides its positioner with `hidden`, the kit with a closed popover too.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: block-size, height, inline-size, width "auto" is "fit-content"",
        "div[2] > context-menu-positioner: inset-block-start, inset-inline-start, left, top "0px" is "auto"",
        "div[2] > context-menu-positioner: opacity "0" is "1"",
        "div[2] > context-menu-positioner: position "fixed" is "absolute"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "auto"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style opacity "0" is (absent)",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style position "fixed" is "absolute"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("open below the pointer by default", async () => {
    const result = await openMenu(profile)
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "706px" is "414px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "292px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1152px" is "576px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "576px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 576, 292)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "292px auto auto 576px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(576px, 292px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("with offsets and a width of its own", async () => {
    const result = await openMenu({
      ...profile,
      popup: { align: "start", alignOffset: 6, className: "w-56", sideOffset: 10 },
      props: { align: "start", alignOffset: 6, sideOffset: 10 },
      options: { class: "w-56" }
    })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "706px" is "408px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "298px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1056px" is "410px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "646px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 646, 298)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "298px auto auto 646px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(646px, 298px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[3]: data-menu-item (absent) is "log-out"",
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
          h.div.attr("data-sub", "").children(
            ContextMenuSubTrigger(h, menu, submenu, { value: "playlist" }).children("Add to Playlist"),
            ContextMenuSubPopup(h, submenu)?.children(ContextMenuItem(h, submenu, { value: "jazz" }).children("Jazz"))
          )
      }),
      ContextMenuSeparator(h, menu),
      ContextMenuItem(h, menu, { value: "delete", variant: "destructive" }).children(
        TrashIcon(h),
        "Delete",
        ContextMenuShortcut(h).children("⌘⌫")
      )
    ],
    // The kit's submenu draws one node: a wrapper around its trigger and its popup.
    parity: { unwrap: { effect: ["[data-sub]"] } }
  }

  it("on the top, aligned to the start", async () => {
    const result = await openMenu({ ...profile, popup: { align: "start", side: "top" }, props: { align: "start", side: "top" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "706px" is "516px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "190px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1152px" is "512px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "640px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 640, 190)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "190px auto auto 640px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(640px, 190px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("on the bottom, aligned to the start", async () => {
    const result = await openMenu({ ...profile, popup: { align: "start", side: "bottom" }, props: { align: "start", side: "bottom" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "706px" is "414px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "292px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1152px" is "512px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "640px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 640, 292)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "292px auto auto 640px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(640px, 292px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("on the bottom, aligned to the end", async () => {
    const result = await openMenu({ ...profile, popup: { align: "end", side: "bottom" }, props: { align: "end", side: "bottom" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "706px" is "414px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "292px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1152px" is "640px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "512px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 512, 292)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "292px auto auto 512px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(512px, 292px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("on the left, aligned to the end", async () => {
    const result = await openMenu({ ...profile, popup: { align: "end", side: "left" }, props: { align: "end", side: "left" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "706px" is "512px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "194px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1152px" is "644px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "508px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 508, 194)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "194px auto auto 508px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(508px, 194px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("on the right, aligned to the start", async () => {
    const result = await openMenu({ ...profile, popup: { align: "start", side: "right" }, props: { align: "start", side: "right" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "706px" is "418px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "288px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1152px" is "508px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "644px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 644, 288)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "288px auto auto 644px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(644px, 288px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("every kind of item", async () => {
    await page.viewport(1280, 1400)
    const result = await openMenu(player)
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "925px" is "633px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "292px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1121.5px" is "481.5px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "640px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 640, 292)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "292px auto auto 640px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(640px, 292px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[1]: data-menu-item (absent) is "play"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[2]: data-menu-item (absent) is "pause"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[3]: data-menu-item (absent) is "previous"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[4]: data-menu-item (absent) is "next"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[1]: data-menu-item (absent) is "shuffle"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[2]: data-menu-item (absent) is "repeat"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[3]: data-menu-item (absent) is "enhanced"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[1]: data-menu-item (absent) is "artist"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[2]: data-menu-item (absent) is "album"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[3]: data-menu-item (absent) is "title"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[4]: data-menu-item (absent) is "auto-save"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-menu-item (absent) is "playlist"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item: data-menu-item (absent) is "delete"",
      ]
    `)
  })

  it("every kind of item on a small screen, too tall for it", async () => {
    await page.viewport(400, 700)
    const result = await openMenu(player)
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "173px" is "5px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "168px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "228.547px" is "28.5469px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "200px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 200, 168)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "168px auto auto 200px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(200px, 168px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[1]: data-menu-item (absent) is "play"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[2]: data-menu-item (absent) is "pause"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[3]: data-menu-item (absent) is "previous"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[4]: data-menu-item (absent) is "next"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[1]: data-menu-item (absent) is "shuffle"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[2]: data-menu-item (absent) is "repeat"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[3]: data-menu-item (absent) is "enhanced"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[1]: data-menu-item (absent) is "artist"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[2]: data-menu-item (absent) is "album"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[3]: data-menu-item (absent) is "title"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[4]: data-menu-item (absent) is "auto-save"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-menu-item (absent) is "playlist"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item: data-menu-item (absent) is "delete"",
      ]
    `)
  })

  it("every kind of item, dark and right to left", async () => {
    await page.viewport(1280, 1400)
    document.documentElement.dir = "rtl"
    document.documentElement.classList.add("dark")
    const result = await openMenu({ ...player, popup: {}, props: {}, options: {} })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "925px" is "633px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "292px"",
        "div[2] > context-menu-positioner: inset-inline-end, left "0px" is "561px"",
        "div[2] > context-menu-positioner: inset-inline-start, right "1121.5px" is "560.5px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 561, 292)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "292px auto auto 561px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(561px, 292px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[1]: data-menu-item (absent) is "play"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[2]: data-menu-item (absent) is "pause"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[3]: data-menu-item (absent) is "previous"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[4]: data-menu-item (absent) is "next"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[1]: data-menu-item (absent) is "shuffle"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[2]: data-menu-item (absent) is "repeat"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[3]: data-menu-item (absent) is "enhanced"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[1]: data-menu-item (absent) is "artist"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[2]: data-menu-item (absent) is "album"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[3]: data-menu-item (absent) is "title"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[4]: data-menu-item (absent) is "auto-save"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-menu-item (absent) is "playlist"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item: data-menu-item (absent) is "delete"",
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
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "678px" is "386px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "292px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1129.33px" is "489.328px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "640px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 640, 292)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "292px auto auto 640px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(640px, 292px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[1]: data-menu-item (absent) is "auto-save"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[2]: data-menu-item (absent) is "notifications"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[3]: data-menu-item (absent) is "dark-mode"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[4]: data-menu-item (absent) is "beta"",
      ]
    `)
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
          element: h.a.attr("href", "#particles"),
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
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "581px" is "289px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "292px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1152px" is "512px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "640px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 640, 292)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "292px auto auto 640px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(640px, 292px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-link-item[1]: data-menu-item (absent) is "docs"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-link-item[2]: data-menu-item (absent) is "particles"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-link-item[3]: data-menu-item (absent) is "delete-link"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group > context-menu-item[1]: data-menu-item (absent) is "edit"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group > context-menu-item[2]: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-menu-item (absent) is "more"",
      ]
    `)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "678px" is "386px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "292px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1152px" is "576px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "576px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 576, 292)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "292px auto auto 576px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(576px, 292px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group > context-menu-item: data-menu-item (absent) is "profile"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group > context-menu-link-item: data-menu-item (absent) is "docs"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group > context-menu-sub-trigger: data-menu-item (absent) is "more"",
      ]
    `)
  })

  // The mouse over the item whose text starts with `label`. The submenu is held closed on both sides: resting on its
  // item would open it after a delay.
  const highlighted = async (label: string) => {
    await page.viewport(1280, 1400)
    return openMenu({
      ...player,
      parity: {
        ...player.parity,
        scope: "[data-slot=context-menu-positioner] [data-highlighted]",
        interact: async (body) => {
          await rightClick(body)
          const items = Array.from(body.querySelectorAll("[data-slot=context-menu-popup] [role^=menuitem]"))
          // The mouse has to move: an item that appears under a still pointer isn't hovered.
          await userEvent.hover(items.find((item) => item.textContent?.startsWith("Previous") === true)!)
          await userEvent.hover(items.find((item) => item.textContent?.startsWith(label) === true)!)
          await vi.waitFor(() => expect(body.querySelector("[data-highlighted]")?.textContent).toContain(label))
        }
      }
    })
  }

  it("the highlighted item", async () => {
    const result = await highlighted("Next")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[4]: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[1] > context-menu-item[4]: data-menu-item (absent) is "next"",
      ]
    `)
  })

  it("the highlighted checkbox item", async () => {
    const result = await highlighted("Repeat")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[2]: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[2]: data-menu-item (absent) is "repeat"",
      ]
    `)
  })

  it("the highlighted switch", async () => {
    const result = await highlighted("Auto save")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[4]: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item[4]: data-menu-item (absent) is "auto-save"",
      ]
    `)
  })

  it("the highlighted radio item", async () => {
    const result = await highlighted("Artist")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[1]: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-group[2] > context-menu-radio-group > context-menu-radio-item[1]: data-menu-item (absent) is "artist"",
      ]
    `)
  })

  it("the highlighted submenu trigger", async () => {
    const result = await highlighted("Add to Playlist")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-menu-item (absent) is "playlist"",
      ]
    `)
  })

  it("the highlighted destructive item", async () => {
    const result = await highlighted("Delete")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item: data-menu-item (absent) is "delete"",
      ]
    `)
  })

  // `prop:focused` differs only for menus open from the first render, before any input: Base UI focuses the submenu's
  // trigger, the kit the popup. Opened by the user, both focus the same items.
  it("two levels of submenus: the first popup", async () => {
    const result = await nestedMenu({
      scope,
      unwrap: { effect: ["[data-sub]"] },
      remove: { reference: [portalMarker], effect: [subPositioner] }
    })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, and the undrawn outline of the item that `:focus-visible` matches.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > context-menu-positioner: bottom, inset-block-end "706px" is "414px"",
        "div[2] > context-menu-positioner: inset-block-start, top "0px" is "292px"",
        "div[2] > context-menu-positioner: inset-inline-end, right "1140.06px" is "570.062px"",
        "div[2] > context-menu-positioner: inset-inline-start, left "0px" is "570px"",
        "div[2] > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > context-menu-positioner: transform "matrix(1, 0, 0, 1, 570, 292)" is "none"",
        "div[2] > context-menu-positioner: --transform-origin "70.00000000000006px -4px" is "70px -4px"",
        "div[2] > context-menu-positioner > context-menu-popup: outline-width "3px" is "1px"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=context-menu-sub-trigger] ~ span[aria-owns]")",
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=context-menu-sub-trigger] ~ span[aria-owns]")",
        "effect only: <div data-nested data-slot="context-menu-positioner" data-open data-side="inline-end" data-align="start" role="presentation" popover="manual"> (removed by "[data-slot=context-menu-positioner]:has(> [data-slot=context-menu-sub-content])")",
        "effect only: <div data-nested data-slot="context-menu-positioner" data-open data-side="inline-end" data-align="start" role="presentation" popover="manual"> (removed by "[data-slot=context-menu-positioner]:has(> [data-slot=context-menu-sub-content])")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div > context-menu-trigger: aria-hidden (absent) is "true"",
        "div > context-menu-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > context-menu-positioner: style --transform-origin "70.00000000000006px -4px" is "70px -4px"",
        "div[2] > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > context-menu-positioner: style inset (absent) is "292px auto auto 570px"",
        "div[2] > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > context-menu-positioner: style transform "translate(570px, 292px)" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup: prop:focused (absent) is "true"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[1]: data-menu-item (absent) is "one"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: aria-controls "@context-menu-sub-content" is "(missing)"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-highlighted "" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-menu-item (absent) is "playlist"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: prop:focused "true" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item[2]: data-menu-item (absent) is "two"",
      ]
    `)
  })

  it("two levels of submenus: the second popup", async () => {
    const result = await nestedMenu({
      scope: subPositioner,
      unwrap: { effect: ["[data-sub]"] },
      remove: { reference: [portalMarker], effect: [`${subPositioner} ${subPositioner}`] }
    })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > div > context-menu-positioner: bottom, inset-block-end "706px" is "386px"",
        "div[2] > div > context-menu-positioner: inset-block-start, top "0px" is "320px"",
        "div[2] > div > context-menu-positioner: inset-inline-end, right "1152px" is "447px"",
        "div[2] > div > context-menu-positioner: inset-inline-start, left "0px" is "705px"",
        "div[2] > div > context-menu-positioner: overlay "none" is "auto"",
        "div[2] > div > context-menu-positioner: transform "matrix(1, 0, 0, 1, 705, 320)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=context-menu-sub-trigger] ~ span[aria-owns]")",
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=context-menu-sub-trigger] ~ span[aria-owns]")",
        "effect only: <div data-nested data-slot="context-menu-positioner" data-open data-side="inline-end" data-align="start" role="presentation" popover="manual"> (removed by "[data-slot=context-menu-positioner]:has(> [data-slot=context-menu-sub-content]) [data-slot=context-menu-positioner]:has(> [data-slot=context-menu-sub-content])")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > div > context-menu-positioner: popover (absent) is "manual"",
        "div[2] > div > context-menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > div > context-menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > div > context-menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > div > context-menu-positioner: style inset (absent) is "320px auto auto 705px"",
        "div[2] > div > context-menu-positioner: style left "0px" is (absent)",
        "div[2] > div > context-menu-positioner: style margin (absent) is "0px"",
        "div[2] > div > context-menu-positioner: style overflow (absent) is "visible"",
        "div[2] > div > context-menu-positioner: style top "0px" is (absent)",
        "div[2] > div > context-menu-positioner: style transform "translate(705px, 320px)" is (absent)",
        "div[2] > div > context-menu-positioner > context-menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[1]: data-menu-item (absent) is "jazz"",
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-sub-trigger: aria-controls "@context-menu-sub-content" is "(missing)"",
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-sub-trigger: data-menu-active (absent) is """,
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-sub-trigger: data-menu-item (absent) is "rock"",
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[2]: data-menu-item (absent) is "pop"",
      ]
    `)
  })

  it("two levels of submenus: the third popup", async () => {
    const result = await nestedMenu({ scope: "[data-slot=context-menu-sub-content].w-40" })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > div > context-menu-positioner > context-menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[1]: data-menu-item (absent) is "hard-rock"",
        "div[2] > div > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[2]: data-menu-item (absent) is "soft-rock"",
        "div[2] > div > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[3]: data-menu-item (absent) is "metal"",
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
              ContextMenuSubPopup(h, submenu)?.children(
                playlists.map(({ label, value }) => ContextMenuItem(h, submenu, { value }).children(label))
              )
            )
        })
      ],
      parity: { scope: "[data-slot=context-menu-sub-content]" }
    })

  it("a submenu aligned to the center", async () => {
    // coss drops its -5px `alignOffset` when a submenu is centred.
    const result = await submenu("center", {}, { alignOffset: 0 })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > context-menu-positioner > context-menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[1]: data-menu-item (absent) is "jazz"",
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[2]: data-menu-item (absent) is "rock"",
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[3]: data-menu-item (absent) is "pop"",
      ]
    `)
  })

  it("a submenu aligned to the end", async () => {
    const result = await submenu("end", {})
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > context-menu-positioner > context-menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[1]: data-menu-item (absent) is "jazz"",
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[2]: data-menu-item (absent) is "rock"",
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[3]: data-menu-item (absent) is "pop"",
      ]
    `)
  })

  it("a submenu with offsets", async () => {
    const result = await submenu("start", { alignOffset: 3, sideOffset: 6 })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > context-menu-positioner > context-menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[1]: data-menu-item (absent) is "jazz"",
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[2]: data-menu-item (absent) is "rock"",
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item[3]: data-menu-item (absent) is "pop"",
      ]
    `)
  })

  // Each popup on its own: the kit draws the submenu's inside the menu's.
  const insideStyledAncestor = (which: "popup" | "sub-content") =>
    parity({
      reference: (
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
                ContextMenuPopup(h, menu, { class: "w-56" })?.children(
                  "Plain text",
                  ContextMenuItem(h, menu, { value: "copy" }).children("Copy", ContextMenuShortcut(h).children("⌘C")),
                  ContextMenuCheckboxItem(h, menu, { value: "rulers" }).children("Rulers"),
                  Menu(h, {
                    props: { open: true, items: playlists, parentItem: "playlist", ...contextMenuSubDefaults },
                    onEmit: ignore,
                    view: (submenu) =>
                      h.div.attr("data-sub", "").children(
                        ContextMenuSubTrigger(h, menu, submenu, { value: "playlist" }).children("Add to Playlist"),
                        ContextMenuSubPopup(h, submenu)?.children(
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
        // The same item is highlighted on both sides, and nothing has the focus: they count `:focus-visible` differently.
        await userEvent.hover(body.querySelector("[data-slot=context-menu-item]")!)
        await vi.waitFor(() =>
          expect(body.querySelector("[data-slot=context-menu-item]")!.hasAttribute("data-highlighted")).toBe(true)
        )
        ;(document.activeElement as HTMLElement).blur()
      },
      remove: {
        reference: [portalMarker],
        effect: which === "popup" ? ["[data-sub] > [data-slot=context-menu-positioner]"] : []
      },
      unwrap: { effect: ["[data-sub]"] },
      scope: `[data-slot=context-menu-${which}]`
    })

  it("inside a styled ancestor: the popup takes none of its text styles", async () => {
    const result = await insideStyledAncestor("popup")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=context-menu-sub-trigger] ~ span[aria-owns]")",
        "effect only: <div data-nested data-slot="context-menu-positioner" data-open data-side="inline-end" data-align="start" role="presentation" popover="manual"> (removed by "[data-sub] > [data-slot=context-menu-positioner]")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > context-menu-positioner > context-menu-popup: data-instant "click" is (absent)",
        "div[2] > context-menu-positioner > context-menu-popup: data-menu-popup (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-item: data-menu-item (absent) is "copy"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-checkbox-item: data-menu-item (absent) is "rulers"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: aria-controls "@context-menu-sub-content" is "(missing)"",
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-menu-active (absent) is """,
        "div[2] > context-menu-positioner > context-menu-popup > div > context-menu-sub-trigger: data-menu-item (absent) is "playlist"",
      ]
    `)
  })

  // The popup has no colour class: text that isn't an item's or a label's is drawn in what the popup inherits.
  for (const which of ["popup", "sub-content"] as const) {
    it(`inside a styled ancestor, dark: plain text in the ${which} has the page's colour`, async () => {
      document.documentElement.classList.add("dark")
      const result = await insideStyledAncestor(which)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("inside a styled ancestor: the submenu's popup takes none of its text styles", async () => {
    const result = await insideStyledAncestor("sub-content")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=context-menu-sub-trigger] ~ span[aria-owns]")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > div > context-menu-positioner > context-menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > context-menu-positioner > context-menu-sub-content > div > context-menu-item: data-menu-item (absent) is "jazz"",
      ]
    `)
  })
})
