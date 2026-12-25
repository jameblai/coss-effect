import { Button } from "#ui/button"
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
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  RequestedOpenPlayer: {},
  RequestedClosePlayer: {},
  RequestedOpenPlaylists: {},
  RequestedClosePlaylists: {},
  PickedItem: { value: Schema.String, checked: Schema.optional(Schema.Boolean) }
})

const sorts = [{ value: "artist", label: "Artist" }, { value: "album", label: "Album" }]
const playlists = [{ value: "jazz", label: "Jazz" }, { value: "rock", label: "Rock" }]

const Player = Html.component({
  name: "Player",
  props: Schema.Struct({ openOnHover: Schema.Boolean }),
  model: Schema.Struct({
    open: Schema.Boolean,
    playlists: Schema.Boolean,
    shuffle: Schema.Boolean,
    autoSave: Schema.Boolean,
    sort: Schema.String,
    picked: Schema.Array(Schema.String)
  }),
  message: Message
}).make({
  init: () => ({ open: false, playlists: false, shuffle: false, autoSave: false, sort: "artist", picked: [] }),
  update: {
    RequestedOpenPlayer: ($) => $.evolve({ open: true }),
    RequestedClosePlayer: ($) => $.evolve({ open: false, playlists: false }),
    RequestedOpenPlaylists: ($) => $.evolve({ playlists: true }),
    RequestedClosePlaylists: ($) => $.evolve({ playlists: false }),
    PickedItem: ($, { checked, value }) => {
      if (value === "shuffle") return $.evolve({ shuffle: checked === true })
      if (value === "auto-save") return $.evolve({ autoSave: checked === true })
      if (sorts.some((sort) => sort.value === value)) return $.evolve({ sort: value })
      return $.evolve({ picked: [...$.model.picked, value] })
    }
  },
  view: (h, model) => {
    const reports = {
      Picked: ({ checked, value }: { readonly value: string; readonly checked?: boolean | undefined }) =>
        Message.PickedItem({ checked, value }),
      Highlighted: () => undefined,
      RequestedQuery: () => undefined,
      Settled: () => undefined
    }
    return h.div.class("flex h-[36rem] flex-col items-center justify-center").children(
      Menu(h, {
        props: {
          ...menuDefaults,
          open: model.open,
          items: [
            { value: "play", label: "Play" },
            { value: "pause", label: "Pause", disabled: true },
            { value: "next", label: "Next" },
            { value: "shuffle", label: "Shuffle", checked: model.shuffle },
            { value: "auto-save", label: "Auto save", checked: model.autoSave },
            ...sorts.map((sort) => ({ ...sort, checked: sort.value === model.sort })),
            { value: "playlists", label: "Playlists" },
            { value: "docs", label: "Docs" },
            { value: "delete", label: "Delete" }
          ]
        },
        onEmit: {
          ...reports,
          RequestedOpen: () => Message.RequestedOpenPlayer(),
          RequestedClose: () => Message.RequestedClosePlayer()
        },
        view: (menu) =>
          h.div.children(
            Button(h, {
              element: MenuTrigger(h, menu, { openOnHover: h.props.openOnHover, delay: 0 }),
              variant: "outline"
            }).children("Open menu"),
            MenuPopup(h, menu, { element: h.div.attr("aria-description", "Player") }).children(
              MenuItem(h, menu, { value: "play" }).children("Play"),
              MenuItem(h, menu, { value: "pause" }).children("Pause"),
              MenuItem(h, menu, { value: "next", closeOnClick: false }).children("Next"),
              MenuSeparator(h, menu),
              MenuCheckboxItem(h, menu, { value: "shuffle", element: h.div.attr("title", "Any order") }).children(
                "Shuffle"
              ),
              MenuCheckboxItem(h, menu, { value: "auto-save", variant: "switch" }).children("Auto save"),
              MenuGroup(h, menu, { group: "sort" }).children(
                MenuGroupLabel(h, menu, { group: "sort" }).children("Sort by"),
                MenuRadioGroup(h, menu).children(
                  sorts.map(({ label, value }) =>
                    MenuRadioItem(h, menu, { value, element: h.div.attr("title", `By ${value}`) }).children(label)
                  )
                )
              ),
              Menu(h, {
                props: { ...menuSubDefaults, open: model.playlists, items: playlists, parentItem: "playlists" },
                onEmit: {
                  ...reports,
                  RequestedOpen: () => Message.RequestedOpenPlaylists(),
                  RequestedClose: () => Message.RequestedClosePlaylists()
                },
                view: (submenu) =>
                  h.div.children(
                    MenuSubTrigger(h, menu, submenu, { value: "playlists" }).children("Playlists"),
                    MenuSubPopup(h, submenu, { element: h.div.attr("aria-description", "Lists") }).children(
                      playlists.map(({ label, value }) => MenuItem(h, submenu, { value }).children(label))
                    )
                  )
              }),
              MenuLinkItem(h, menu, { value: "docs", href: "#docs" }).children("Docs"),
              MenuItem(h, menu, { value: "delete", variant: "destructive" }).children("Delete")
            )
          )
      }),
      h.output.children(model.picked.join(","))
    )
  }
})

describe("menu", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    window.history.replaceState(null, "", window.location.pathname + window.location.search)
  })

  const bySlot = (slot: string) => document.querySelector<HTMLElement>(`[data-slot=${slot}]`)
  const popup = () => bySlot("menu-popup")!
  const submenu = () => bySlot("menu-sub-content")!
  const trigger = () => bySlot("menu-trigger")!
  const item = (label: string) =>
    Array.from(document.querySelectorAll<HTMLElement>("[role^=menuitem]")).find((node) => node.textContent === label)!
  const picked = () => document.querySelector("output")!.textContent
  const highlights = (label: string) =>
    vi.waitFor(() => {
      expect(item(label).hasAttribute("data-highlighted")).toBe(true)
      expect(document.activeElement).toBe(item(label))
    })
  const opens = async () => {
    await vi.waitFor(() => expect(popup().checkVisibility()).toBe(true))
    await mounted!.settle()
  }
  const closes = () => vi.waitFor(() => expect(popup().checkVisibility()).toBe(false))
  const picks = (values: string) => vi.waitFor(() => expect(picked()).toBe(values))
  const open = async () => {
    await userEvent.click(trigger())
    await opens()
  }
  const openWithKeyboard = async () => {
    trigger().focus()
    await userEvent.keyboard("{Enter}")
    await opens()
    await highlights("Play")
  }

  it("opens below its trigger, and closes by Escape, a press outside and an item", async () => {
    mounted = await mount(Player, { openOnHover: false })
    expect(popup().checkVisibility()).toBe(false)
    expect(trigger().getAttribute("aria-expanded")).toBe("false")

    await open()
    expect(trigger().getAttribute("aria-expanded")).toBe("true")
    await vi.waitFor(() => {
      const box = popup().getBoundingClientRect()
      const anchor = trigger().getBoundingClientRect()
      expect(box.width).toBeGreaterThanOrEqual(128)
      expect(box.top).toBeCloseTo(anchor.bottom + 4, 0)
      expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
    })

    await userEvent.keyboard("{Escape}")
    await closes()
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))

    await open()
    await userEvent.click(document.body, { force: true, position: { x: 5, y: 5 } })
    await closes()

    await open()
    await userEvent.click(item("Play"))
    await closes()
    await picks("play")
  })

  it("gives the popups and the checked items the attributes of the caller's `element`", async () => {
    mounted = await mount(Player, { openOnHover: false })
    expect(popup().getAttribute("aria-description")).toBe("Player")
    expect(submenu().getAttribute("aria-description")).toBe("Lists")
    expect(bySlot("menu-checkbox-item")!.title).toBe("Any order")
    expect(bySlot("menu-radio-item")!.title).toBe("By artist")
  })

  it("moves with the arrow keys, Home, End and typing, and picks with Enter", async () => {
    mounted = await mount(Player, { openOnHover: false })
    await openWithKeyboard()
    // A disabled item is reached and can't be picked.
    await userEvent.keyboard("{ArrowDown}")
    await highlights("Pause")
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(popup().checkVisibility()).toBe(true)
    expect(picked()).toBe("")
    await userEvent.keyboard("{End}")
    await highlights("Delete")
    await userEvent.keyboard("{ArrowDown}")
    await highlights("Play")
    await userEvent.keyboard("{ArrowUp}")
    await highlights("Delete")
    await userEvent.keyboard("{Home}")
    await highlights("Play")
    await userEvent.keyboard("n")
    await highlights("Next")
    // `closeOnClick: false` keeps the menu open.
    await userEvent.keyboard("{Enter}")
    await picks("next")
    expect(popup().checkVisibility()).toBe(true)
    await userEvent.keyboard("{Home}")
    await highlights("Play")
    await userEvent.keyboard("{Enter}")
    await closes()
    await picks("next,play")
  })

  it("toggles checkbox and switch items and chooses radio items, staying open", async () => {
    mounted = await mount(Player, { openOnHover: false })
    await open()
    const tick = (label: string) => item(label).querySelector("svg")

    expect(tick("Shuffle")).toBeNull()
    await userEvent.click(item("Shuffle"))
    await vi.waitFor(() => expect(item("Shuffle").getAttribute("aria-checked")).toBe("true"))
    expect(tick("Shuffle")!.getBoundingClientRect().width).toBeGreaterThan(0)
    await userEvent.click(item("Shuffle"))
    await vi.waitFor(() => expect(tick("Shuffle")).toBeNull())

    const track = () => item("Auto save").querySelector<HTMLElement>("span[aria-hidden]")!
    const thumb = () => track().firstElementChild!.getBoundingClientRect()
    const off = { background: getComputedStyle(track()).backgroundColor, left: thumb().left }
    await userEvent.click(item("Auto save"))
    await vi.waitFor(() => expect(item("Auto save").getAttribute("aria-checked")).toBe("true"))
    await vi.waitFor(() => expect(thumb().left).toBeGreaterThan(off.left))
    expect(getComputedStyle(track()).backgroundColor).not.toBe(off.background)

    expect(tick("Artist")).not.toBeNull()
    await userEvent.click(item("Album"))
    await vi.waitFor(() => expect(item("Album").getAttribute("aria-checked")).toBe("true"))
    expect(item("Artist").getAttribute("aria-checked")).toBe("false")
    expect(tick("Artist")).toBeNull()
    expect(tick("Album")).not.toBeNull()
    expect(popup().checkVisibility()).toBe(true)
    expect(picked()).toBe("")
  })

  it("opens a submenu beside its item with the keyboard, and goes back", async () => {
    mounted = await mount(Player, { openOnHover: false })
    await openWithKeyboard()
    await userEvent.keyboard("pl")
    await highlights("Playlists")
    expect(submenu().checkVisibility()).toBe(false)
    await userEvent.keyboard("{ArrowRight}")
    await highlights("Jazz")
    await vi.waitFor(() => {
      const box = submenu().getBoundingClientRect()
      const anchor = item("Playlists").getBoundingClientRect()
      expect(box.left).toBeCloseTo(anchor.right, 0)
      expect(box.top).toBeCloseTo(anchor.top - 5, 0)
    })
    expect(item("Playlists").hasAttribute("data-popup-open")).toBe(true)

    await userEvent.keyboard("{ArrowLeft}")
    await vi.waitFor(() => expect(submenu().checkVisibility()).toBe(false))
    await highlights("Playlists")
    expect(popup().checkVisibility()).toBe(true)

    // Escape closes the submenu alone, and an item in it closes both.
    await userEvent.keyboard("{Enter}")
    await highlights("Jazz")
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(submenu().checkVisibility()).toBe(false))
    expect(popup().checkVisibility()).toBe(true)
    await highlights("Playlists")
    await userEvent.keyboard("{ArrowRight}")
    await highlights("Jazz")
    await userEvent.keyboard("{ArrowDown}")
    await highlights("Rock")
    await userEvent.keyboard("{Enter}")
    await closes()
    expect(submenu().checkVisibility()).toBe(false)
    await picks("rock")
  })

  it("opens a submenu when the mouse rests on its item, and picks from it", async () => {
    mounted = await mount(Player, { openOnHover: false })
    await open()
    await userEvent.hover(item("Next"))
    await vi.waitFor(() => expect(item("Next").hasAttribute("data-highlighted")).toBe(true))
    await userEvent.hover(item("Playlists"))
    await vi.waitFor(() => expect(submenu().checkVisibility()).toBe(true))
    await userEvent.click(item("Rock"))
    await closes()
    await picks("rock")
  })

  it("opens on hover, follows a link and closes", async () => {
    mounted = await mount(Player, { openOnHover: true })
    await userEvent.hover(document.body, { position: { x: 5, y: 5 } })
    await userEvent.hover(trigger())
    await opens()
    await userEvent.click(item("Docs"))
    await closes()
    await vi.waitFor(() => expect(window.location.hash).toBe("#docs"))
    await picks("docs")
  })

  // The design's menu has no enter or exit transition of its own, only its switch moves.
  it("with motion on: shows and goes at once, and slides the switch", async () => {
    mounted = await mount(Player, { openOnHover: false }, { motion: true })
    await userEvent.click(trigger())
    await vi.waitFor(() => expect(popup().hasAttribute("data-open")).toBe(true))
    expect(popup().getAnimations({ subtree: true })).toEqual([])
    await vi.waitFor(() => expect(popup().hasAttribute("data-starting-style")).toBe(false))
    await opens()

    const track = item("Auto save").querySelector<HTMLElement>("span[aria-hidden]")!
    const thumb = track.firstElementChild!
    const moved: Array<string> = []
    for (const target of [track, thumb]) {
      target.addEventListener("transitionrun", (event) => moved.push((event as TransitionEvent).propertyName))
    }
    await userEvent.click(item("Auto save"))
    await vi.waitFor(() => {
      expect(moved).toContain("translate")
      expect(moved).toContain("background-color")
    })
    // The same elements move, they aren't drawn again.
    expect(item("Auto save").querySelector("span[aria-hidden]")).toBe(track)
    expect(track.hasAttribute("data-checked")).toBe(true)

    await userEvent.keyboard("{Escape}")
    await closes()
  })
})
