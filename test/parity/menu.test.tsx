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
  MenuCreateHandle as CossMenuCreateHandle,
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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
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
  MenuCreateHandle,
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
import { parity, type ParityOptions } from "../support/parity.tsx"

type H = Html.H<never>

const ignore = {
  Highlighted: () => undefined,
  Picked: () => undefined,
  RequestedClose: () => undefined,
  RequestedOpen: () => undefined,
  RequestedQuery: () => undefined,
  Settled: () => undefined
}

// The popup is drawn inside this on the Effect side alone, as in a styled heading, cell or addon: none of it may reach it.
const styledAncestor =
  "text-xl text-red-600 font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

// The trigger sits in the middle of a tall box, so the popup fits on every side.
const frame = "flex h-[36rem] items-center justify-center"

// Base UI moves the positioners to portals at the end of <body>. The kit shows them in place, in the top layer.
// Hence what every open menu pins, on the positioner alone: `popover`, the reset of the look a browser gives a
// popover, `overlay`, and placement by `left` and `top` where Base UI writes a `transform`. The popup's box is equal.
// `data-menu-*` is the kit's own bookkeeping.
const scope = ["[data-slot=menu-trigger]", "[data-slot=menu-positioner]"]
const subPositioner = "[data-slot=menu-positioner]:has(> [data-slot=menu-sub-content])"

// The empty node Base UI leaves next to an open submenu's trigger, which owns the portal elsewhere in the page.
const portalMarker = "[data-slot=menu-sub-trigger] ~ span[aria-owns]"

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
  readonly options?: MenuPopupOptions
  readonly parity?: Partial<ParityOptions>
}

/** An open menu under an outline button, as every coss example draws it. */
const openMenu = (c: Case) =>
  parity({
    reference: (
      <div className={frame}>
        <CossMenu open>
          <CossMenuTrigger render={<CossButton variant="outline" />}>Open menu</CossMenuTrigger>
          <CossMenuPopup {...c.popup}>{c.reference}</CossMenuPopup>
        </CossMenu>
      </div>
    ),
    effect: (h) =>
      Menu(h, {
        props: { open: true, items: c.items, ...menuDefaults, ...c.props },
        onEmit: ignore,
        view: (menu) =>
          h.div.class(frame).children(
            Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
            MenuPopup(h, menu, c.options)?.children(c.effect(h, menu))
          )
      }),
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

// A menu with a submenu open, and a submenu open in that one.
const nestedMenu = (options: Partial<ParityOptions>) =>
  parity({
    reference: (
      <div className={frame}>
        <CossMenu open>
          <CossMenuTrigger render={<CossButton variant="outline" />}>Open menu</CossMenuTrigger>
          <CossMenuPopup>
            <CossMenuItem>Item one</CossMenuItem>
            <CossMenuSub open>
              <CossMenuSubTrigger>Add to Playlist</CossMenuSubTrigger>
              <CossMenuSubPopup>
                <CossMenuItem>Jazz</CossMenuItem>
                <CossMenuSub open>
                  <CossMenuSubTrigger>Rock</CossMenuSubTrigger>
                  <CossMenuSubPopup className="w-40">
                    <CossMenuItem>Hard Rock</CossMenuItem>
                    <CossMenuItem>Soft Rock</CossMenuItem>
                    <CossMenuSeparator />
                    <CossMenuItem>Metal</CossMenuItem>
                  </CossMenuSubPopup>
                </CossMenuSub>
                <CossMenuItem>Pop</CossMenuItem>
              </CossMenuSubPopup>
            </CossMenuSub>
            <CossMenuItem>Item two</CossMenuItem>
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
            MenuPopup(h, menu)?.children(
              MenuItem(h, menu, { value: "one" }).children("Item one"),
              Menu(h, {
                props: { open: true, items: playlists, parentItem: "playlist", ...menuSubDefaults },
                onEmit: ignore,
                view: (playlist) =>
                  h.div.attr("data-sub", "").children(
                    MenuSubTrigger(h, menu, playlist, { value: "playlist" }).children("Add to Playlist"),
                    MenuSubPopup(h, playlist)?.children(
                      MenuItem(h, playlist, { value: "jazz" }).children("Jazz"),
                      Menu(h, {
                        props: { open: true, items: rock, parentItem: "rock", ...menuSubDefaults },
                        onEmit: ignore,
                        view: (genre) =>
                          h.div.attr("data-sub", "").children(
                            MenuSubTrigger(h, playlist, genre, { value: "rock" }).children("Rock"),
                            MenuSubPopup(h, genre, { class: "w-40" })
                              ?.children(
                                MenuItem(h, genre, { value: "hard-rock" }).children("Hard Rock"),
                                MenuItem(h, genre, { value: "soft-rock" }).children("Soft Rock"),
                                MenuSeparator(h, genre),
                                MenuItem(h, genre, { value: "metal" }).children("Metal")
                              )
                          )
                      }),
                      MenuItem(h, playlist, { value: "pop" }).children("Pop")
                    )
                  )
              }),
              MenuItem(h, menu, { value: "two" }).children("Item two")
            )
          )
      }),
    ...options
  })

describe("menu", () => {
  // As coss's setup has it on <body>.
  beforeEach(() => document.documentElement.classList.add("text-foreground"))
  afterEach(async () => {
    document.documentElement.classList.remove("text-foreground")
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
              MenuPopup(h, menu)?.children(profile.effect(h, menu))
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a trigger drawn elsewhere, through a handle", async () => {
    const handle = CossMenuCreateHandle()
    const result = await parity({
      reference: (
        <>
          <CossMenuTrigger handle={handle} id="open" render={<CossButton variant="outline" />}>Open menu</CossMenuTrigger>
          <CossMenu handle={handle} />
        </>
      ),
      effect: (h) =>
        Button(h, {
          element: MenuTrigger(
            h,
            MenuCreateHandle(h, { id: "actions", open: false, onPress: undefined as never }),
            { element: h.button.id("open") }
          ),
          variant: "outline"
        }).children("Open menu")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "menu-trigger: data-menu-active (absent) is """,
        "menu-trigger: data-menu-trigger (absent) is "actions"",
      ]
    `)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("closed and kept mounted: the popup is there, hidden", async () => {
    const result = await parity({
      reference: (
        <div className={frame}>
          <CossMenu>
            <CossMenuTrigger render={<CossButton variant="outline" />}>Open menu</CossMenuTrigger>
            <CossMenuPopup portalProps={{ keepMounted: true }}>{profile.reference}</CossMenuPopup>
          </CossMenu>
        </div>
      ),
      effect: (h) =>
        Menu(h, {
          props: { open: false, items: profile.items, ...menuDefaults },
          onEmit: ignore,
          view: (menu) =>
            h.div.class(frame).children(
              Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
              MenuPopup(h, menu, { portalProps: { keepMounted: true } })?.children(profile.effect(h, menu))
            )
        }),
      scope
    })
    expect(result.design).toEqual([])
    // Not displayed on either side: Base UI hides its positioner with `hidden`, the kit with a closed popover too.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: block-size, height, inline-size, width "auto" is "fit-content"",
        "div[2] > menu-positioner: inset-block-start, inset-inline-start, left, top "0px" is "auto"",
        "div[2] > menu-positioner: opacity "0" is "1"",
        "div[2] > menu-positioner: position "fixed" is "absolute"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "auto"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style opacity "0" is (absent)",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style position "fixed" is "absolute"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("open, below by default", async () => {
    const result = await openMenu(profile)
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "706px" is "398px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, right "1152px" is "576px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "576px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 576, 308)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 576px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(576px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("on the top, aligned to the start", async () => {
    const result = await openMenu({ ...profile, popup: { align: "start", side: "top" }, props: { align: "start", side: "top" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "706px" is "532px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "174px"",
        "div[2] > menu-positioner: inset-inline-end, right "1152px" is "562px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "590px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 590, 174)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "174px auto auto 590px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(590px, 174px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("on the bottom, aligned to the start", async () => {
    const result = await openMenu({ ...profile, popup: { align: "start", side: "bottom" }, props: { align: "start", side: "bottom" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "706px" is "398px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, right "1152px" is "562px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "590px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 590, 308)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 590px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(590px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("on the bottom, aligned to the end", async () => {
    const result = await openMenu({ ...profile, popup: { align: "end", side: "bottom" }, props: { align: "end", side: "bottom" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "706px" is "398px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, right "1152px" is "590px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "562px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 562, 308)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 562px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(562px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("on the left, aligned to the end", async () => {
    const result = await openMenu({ ...profile, popup: { align: "end", side: "left" }, props: { align: "end", side: "left" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "706px" is "496px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "210px"",
        "div[2] > menu-positioner: inset-inline-end, right "1152px" is "694px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "458px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 458, 210)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "210px auto auto 458px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(458px, 210px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("on the right, aligned to the start", async () => {
    const result = await openMenu({ ...profile, popup: { align: "start", side: "right" }, props: { align: "start", side: "right" } })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "706px" is "434px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "272px"",
        "div[2] > menu-positioner: inset-inline-end, right "1152px" is "458px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "694px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 694, 272)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "272px auto auto 694px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(694px, 272px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })

  it("with offsets, a width of its own and a name", async () => {
    const result = await openMenu({
      ...profile,
      popup: { align: "start", alignOffset: 6, "aria-label": "Account", className: "w-56", sideOffset: 10 },
      props: { align: "start", alignOffset: 6, sideOffset: 10 },
      options: { class: "w-56" },
      parity: {
        effect: (h) =>
          Menu(h, {
            props: { open: true, items: profile.items, ...menuDefaults, align: "start", alignOffset: 6, sideOffset: 10 },
            onEmit: ignore,
            view: (menu) =>
              h.div.class(frame).children(
                Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
                MenuPopup(h, menu, { class: "w-56" })?.attr("aria-label", "Account").children(profile.effect(h, menu))
              )
          })
      }
    })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "706px" is "392px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "314px"",
        "div[2] > menu-positioner: inset-inline-end, right "1056px" is "460px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "596px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 596, 314)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "314px auto auto 596px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(596px, 314px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: data-menu-item (absent) is "log-out"",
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
          h.div.attr("data-sub", "").children(
            MenuSubTrigger(h, menu, submenu, { value: "playlist" }).children("Add to Playlist"),
            MenuSubPopup(h, submenu)?.children(MenuItem(h, submenu, { value: "jazz" }).children("Jazz"))
          )
      }),
      MenuSeparator(h, menu),
      MenuItem(h, menu, { value: "delete", variant: "destructive" }).children(
        TrashIcon(h),
        "Delete",
        MenuShortcut(h).children("⌘⌫")
      )
    ],
    // The kit's submenu draws one node: a wrapper around its trigger and its popup.
    parity: { unwrap: { effect: ["[data-sub]"] } }
  }

  it("a music player's menu: every kind of item", async () => {
    await page.viewport(1280, 1400)
    const result = await openMenu(player)
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "925px" is "617px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, right "1121.5px" is "531.5px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "590px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 590, 308)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 590px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(590px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[1]: data-menu-item (absent) is "play"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[2]: data-menu-item (absent) is "pause"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[3]: data-menu-item (absent) is "previous"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[4]: data-menu-item (absent) is "next"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[1]: data-menu-item (absent) is "shuffle"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[2]: data-menu-item (absent) is "repeat"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[3]: data-menu-item (absent) is "enhanced"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[1]: data-menu-item (absent) is "artist"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[2]: data-menu-item (absent) is "album"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[3]: data-menu-item (absent) is "title"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[4]: data-menu-item (absent) is "auto-save"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-item (absent) is "playlist"",
        "div[2] > menu-positioner > menu-popup > div > menu-item: data-menu-item (absent) is "delete"",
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
        "div[2] > menu-positioner: bottom, inset-block-end "313px" is "3px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "310px"",
        "div[2] > menu-positioner: inset-inline-end, right "228.547px" is "83.5469px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "145px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 145, 310)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "310px auto auto 145px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(145px, 310px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[1]: data-menu-item (absent) is "play"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[2]: data-menu-item (absent) is "pause"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[3]: data-menu-item (absent) is "previous"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[4]: data-menu-item (absent) is "next"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[1]: data-menu-item (absent) is "shuffle"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[2]: data-menu-item (absent) is "repeat"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[3]: data-menu-item (absent) is "enhanced"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[1]: data-menu-item (absent) is "artist"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[2]: data-menu-item (absent) is "album"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[3]: data-menu-item (absent) is "title"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[4]: data-menu-item (absent) is "auto-save"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-item (absent) is "playlist"",
        "div[2] > menu-positioner > menu-popup > div > menu-item: data-menu-item (absent) is "delete"",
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
        "div[2] > menu-positioner: bottom, inset-block-end "925px" is "617px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, left "0px" is "561px"",
        "div[2] > menu-positioner: inset-inline-start, right "1121.5px" is "560.5px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 561, 308)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 561px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(561px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[1]: data-menu-item (absent) is "play"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[2]: data-menu-item (absent) is "pause"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[3]: data-menu-item (absent) is "previous"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[4]: data-menu-item (absent) is "next"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[1]: data-menu-item (absent) is "shuffle"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[2]: data-menu-item (absent) is "repeat"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[3]: data-menu-item (absent) is "enhanced"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[1]: data-menu-item (absent) is "artist"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[2]: data-menu-item (absent) is "album"",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[3]: data-menu-item (absent) is "title"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[4]: data-menu-item (absent) is "auto-save"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-item (absent) is "playlist"",
        "div[2] > menu-positioner > menu-popup > div > menu-item: data-menu-item (absent) is "delete"",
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
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "678px" is "370px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, right "1129.33px" is "539.328px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "590px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 590, 308)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 590px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(590px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[1]: data-menu-item (absent) is "auto-save"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[2]: data-menu-item (absent) is "notifications"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[3]: data-menu-item (absent) is "dark-mode"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[4]: data-menu-item (absent) is "beta"",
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
          element: h.a.attr("href", "#particles"),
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
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "581px" is "273px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, right "1152px" is "562px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "590px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 590, 308)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 590px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(590px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-link-item[1]: data-menu-item (absent) is "docs"",
        "div[2] > menu-positioner > menu-popup > div > menu-link-item[2]: data-menu-item (absent) is "particles"",
        "div[2] > menu-positioner > menu-popup > div > menu-link-item[3]: data-menu-item (absent) is "delete-link"",
        "div[2] > menu-positioner > menu-popup > div > menu-group > menu-item[1]: data-menu-item (absent) is "edit"",
        "div[2] > menu-positioner > menu-popup > div > menu-group > menu-item[2]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-item (absent) is "more"",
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
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "678px" is "370px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, right "1152px" is "576px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "576px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 576, 308)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 576px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(576px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-group > menu-item: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-group > menu-link-item: data-menu-item (absent) is "docs"",
        "div[2] > menu-positioner > menu-popup > div > menu-group > menu-sub-trigger: data-menu-item (absent) is "more"",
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
        scope: "[data-slot=menu-positioner] [data-highlighted]",
        interact: async (body) => {
          const items = Array.from(body.querySelectorAll("[data-slot=menu-popup] [role^=menuitem]"))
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
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[4]: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > menu-positioner > menu-popup > div > menu-group[1] > menu-item[4]: data-menu-item (absent) is "next"",
      ]
    `)
  })

  it("the highlighted checkbox item", async () => {
    const result = await highlighted("Repeat")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[2]: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[2]: data-menu-item (absent) is "repeat"",
      ]
    `)
  })

  it("the highlighted switch", async () => {
    const result = await highlighted("Auto save")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[4]: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[4]: data-menu-item (absent) is "auto-save"",
      ]
    `)
  })

  it("the highlighted radio item", async () => {
    const result = await highlighted("Artist")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[1]: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > menu-positioner > menu-popup > div > menu-group[2] > menu-radio-group > menu-radio-item[1]: data-menu-item (absent) is "artist"",
      ]
    `)
  })

  it("the highlighted submenu trigger", async () => {
    const result = await highlighted("Add to Playlist")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-item (absent) is "playlist"",
      ]
    `)
  })

  it("the highlighted destructive item", async () => {
    const result = await highlighted("Delete")
    expect(result.design).toEqual([])
    // `outline-style` is `none` on both: only which one the browser counts as `:focus-visible` differs.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner > menu-popup > div > menu-item: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > menu-positioner > menu-popup > div > menu-item: data-menu-item (absent) is "delete"",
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
        "div[2] > menu-positioner: bottom, inset-block-end "706px" is "398px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, right "1140.06px" is "570.062px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "570px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 570, 308)" is "none"",
        "div[2] > menu-positioner: --transform-origin "70.00000000000006px -4px" is "70px -4px"",
        "div[2] > menu-positioner > menu-popup: outline-width "3px" is "1px"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: outline-width "1px" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=menu-sub-trigger] ~ span[aria-owns]")",
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=menu-sub-trigger] ~ span[aria-owns]")",
        "effect only: <div data-nested data-slot="menu-positioner" data-open data-side="inline-end" data-align="start" role="presentation" popover="manual"> (removed by "[data-slot=menu-positioner]:has(> [data-slot=menu-sub-content])")",
        "effect only: <div data-nested data-slot="menu-positioner" data-open data-side="inline-end" data-align="start" role="presentation" popover="manual"> (removed by "[data-slot=menu-positioner]:has(> [data-slot=menu-sub-content])")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style --transform-origin "70.00000000000006px -4px" is "70px -4px"",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 570px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(570px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup: prop:focused (absent) is "true"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "one"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: aria-controls "@menu-sub-content" is "(missing)"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-highlighted "" is (absent)",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-item (absent) is "playlist"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: prop:focused "true" is (absent)",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "two"",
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
        "div[2] > div > menu-positioner: bottom, inset-block-end "706px" is "370px"",
        "div[2] > div > menu-positioner: inset-block-start, top "0px" is "336px"",
        "div[2] > div > menu-positioner: inset-inline-end, right "1152px" is "447px"",
        "div[2] > div > menu-positioner: inset-inline-start, left "0px" is "705px"",
        "div[2] > div > menu-positioner: overlay "none" is "auto"",
        "div[2] > div > menu-positioner: transform "matrix(1, 0, 0, 1, 705, 336)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=menu-sub-trigger] ~ span[aria-owns]")",
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=menu-sub-trigger] ~ span[aria-owns]")",
        "effect only: <div data-nested data-slot="menu-positioner" data-open data-side="inline-end" data-align="start" role="presentation" popover="manual"> (removed by "[data-slot=menu-positioner]:has(> [data-slot=menu-sub-content]) [data-slot=menu-positioner]:has(> [data-slot=menu-sub-content])")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > div > menu-positioner: popover (absent) is "manual"",
        "div[2] > div > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > div > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > div > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > div > menu-positioner: style inset (absent) is "336px auto auto 705px"",
        "div[2] > div > menu-positioner: style left "0px" is (absent)",
        "div[2] > div > menu-positioner: style margin (absent) is "0px"",
        "div[2] > div > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > div > menu-positioner: style top "0px" is (absent)",
        "div[2] > div > menu-positioner: style transform "translate(705px, 336px)" is (absent)",
        "div[2] > div > menu-positioner > menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[1]: data-menu-item (absent) is "jazz"",
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-sub-trigger: aria-controls "@menu-sub-content" is "(missing)"",
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-sub-trigger: data-menu-active (absent) is """,
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-sub-trigger: data-menu-item (absent) is "rock"",
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[2]: data-menu-item (absent) is "pop"",
      ]
    `)
  })

  it("two levels of submenus: the third popup", async () => {
    const result = await nestedMenu({ scope: "[data-slot=menu-sub-content].w-40" })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > div > menu-positioner > menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > div > menu-positioner > menu-sub-content > div > menu-item[1]: data-menu-item (absent) is "hard-rock"",
        "div[2] > div > div > menu-positioner > menu-sub-content > div > menu-item[2]: data-menu-item (absent) is "soft-rock"",
        "div[2] > div > div > menu-positioner > menu-sub-content > div > menu-item[3]: data-menu-item (absent) is "metal"",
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
              MenuSubPopup(h, submenu)?.children(
                playlists.map(({ label, value }) => MenuItem(h, submenu, { value }).children(label))
              )
            )
        })
      ],
      parity: { scope: "[data-slot=menu-sub-content]" }
    })

  it("a submenu aligned to the center", async () => {
    // coss drops its -5px `alignOffset` when a submenu is centred.
    const result = await submenu("center", {}, { alignOffset: 0 })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > menu-positioner > menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[1]: data-menu-item (absent) is "jazz"",
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[2]: data-menu-item (absent) is "rock"",
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[3]: data-menu-item (absent) is "pop"",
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
        "div[2] > div > menu-positioner > menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[1]: data-menu-item (absent) is "jazz"",
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[2]: data-menu-item (absent) is "rock"",
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[3]: data-menu-item (absent) is "pop"",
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
        "div[2] > div > menu-positioner > menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[1]: data-menu-item (absent) is "jazz"",
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[2]: data-menu-item (absent) is "rock"",
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item[3]: data-menu-item (absent) is "pop"",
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
              DropdownMenuContent(h, menu)?.children(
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
                    h.div.attr("data-sub", "").children(
                      DropdownMenuSubTrigger(h, menu, submenu, { value: "more" }).children("More"),
                      DropdownMenuSubContent(h, submenu)?.children(
                        DropdownMenuItem(h, submenu, { value: "jazz" }).children("Jazz")
                      )
                    )
                })
              )
            )
        }),
      scope,
      unwrap: { effect: ["[data-sub]"] }
    })
    expect(result.design).toEqual([])
    // The kit's placement of the positioner, as the top of the file says.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > menu-positioner: bottom, inset-block-end "641px" is "333px"",
        "div[2] > menu-positioner: inset-block-start, top "0px" is "308px"",
        "div[2] > menu-positioner: inset-inline-end, right "1152px" is "562px"",
        "div[2] > menu-positioner: inset-inline-start, left "0px" is "590px"",
        "div[2] > menu-positioner: overlay "none" is "auto"",
        "div[2] > menu-positioner: transform "matrix(1, 0, 0, 1, 590, 308)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner: popover (absent) is "manual"",
        "div[2] > menu-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > menu-positioner: style background-color (absent) is "transparent"",
        "div[2] > menu-positioner: style color (absent) is "var(--foreground)"",
        "div[2] > menu-positioner: style inset (absent) is "308px auto auto 590px"",
        "div[2] > menu-positioner: style left "0px" is (absent)",
        "div[2] > menu-positioner: style margin (absent) is "0px"",
        "div[2] > menu-positioner: style overflow (absent) is "visible"",
        "div[2] > menu-positioner: style top "0px" is (absent)",
        "div[2] > menu-positioner: style transform "translate(590px, 308px)" is (absent)",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-group > menu-item: data-menu-item (absent) is "zoom"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item: data-menu-item (absent) is "rulers"",
        "div[2] > menu-positioner > menu-popup > div > menu-radio-group > menu-radio-item: data-menu-item (absent) is "light"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-item (absent) is "more"",
      ]
    `)
  })

  // Each popup on its own: the kit draws the submenu's inside the menu's.
  const insideStyledAncestor = (which: "popup" | "sub-content") =>
    parity({
      reference: (
        <div>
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
                MenuPopup(h, menu, { class: "w-56" })?.children(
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
                      h.div.attr("data-sub", "").children(
                        MenuSubTrigger(h, menu, submenu, { value: "playlist" }).children("Add to Playlist"),
                        MenuSubPopup(h, submenu)?.children(
                          "Plain text",
                          MenuItem(h, submenu, { value: "jazz" }).children("Jazz")
                        )
                      )
                  })
                )
              )
            )
        }),
      remove: {
        reference: [portalMarker],
        effect: which === "popup" ? ["[data-sub] > [data-slot=menu-positioner]"] : []
      },
      unwrap: { effect: ["[data-sub]"] },
      interact: async (body) => {
        // The same item is highlighted on both sides, and nothing has the focus: they count `:focus-visible` differently.
        await userEvent.hover(body.querySelector("[data-slot=menu-item]")!)
        await vi.waitFor(() =>
          expect(body.querySelector("[data-slot=menu-item]")!.hasAttribute("data-highlighted")).toBe(true)
        )
        ;(document.activeElement as HTMLElement).blur()
      },
      scope: `[data-slot=menu-${which}]`
    })

  it("inside a styled ancestor: the popup takes none of its text styles", async () => {
    const result = await insideStyledAncestor("popup")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=menu-sub-trigger] ~ span[aria-owns]")",
        "effect only: <div data-nested data-slot="menu-positioner" data-open data-side="inline-end" data-align="start" role="presentation" popover="manual"> (removed by "[data-sub] > [data-slot=menu-positioner]")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-group > menu-item: data-menu-item (absent) is "copy"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[1]: data-menu-item (absent) is "rulers"",
        "div[2] > menu-positioner > menu-popup > div > menu-checkbox-item[2]: data-menu-item (absent) is "grid"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: aria-controls "@menu-sub-content" is "(missing)"",
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-sub-trigger: data-menu-item (absent) is "playlist"",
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
        "reference only: <span role="group" aria-owns="…"> (removed by "[data-slot=menu-sub-trigger] ~ span[aria-owns]")",
        "effect only: wrapper <div data-sub> (unwrapped by "[data-sub]")",
        "div[2] > div > menu-positioner > menu-sub-content: data-menu-popup (absent) is """,
        "div[2] > div > menu-positioner > menu-sub-content > div > menu-item: data-menu-item (absent) is "jazz"",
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
                    MenuPopup(h, menu)?.children(profile.effect(h, menu))
                  )
              })
            )
          )
        ),
      scope: ["[data-slot=menu-trigger]", "[data-slot=menu-popup]"]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "table-container > table > table-body > table-row > table-cell[2] > menu-trigger: data-menu-active (absent) is """,
        "div[2] > menu-positioner > menu-popup: data-menu-popup (absent) is """,
        "div[2] > menu-positioner > menu-popup > div > menu-item[1]: data-menu-item (absent) is "profile"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[2]: data-menu-item (absent) is "settings"",
        "div[2] > menu-positioner > menu-popup > div > menu-item[3]: data-menu-item (absent) is "log-out"",
      ]
    `)
  })
})
