import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ContextMenu, Menu } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import {
  ContextMenuCheckboxItem,
  contextMenuDefaults,
  ContextMenuItem,
  ContextMenuLinkItem,
  ContextMenuPopup,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  contextMenuSubDefaults,
  ContextMenuSubPopup,
  ContextMenuSubTrigger,
  ContextMenuTrigger
} from "#ui/context-menu"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  RequestedOpenFileMenu: {},
  RequestedCloseFileMenu: {},
  RequestedOpenShare: {},
  RequestedCloseShare: {},
  PickedItem: { value: Schema.String, checked: Schema.optional(Schema.Boolean) }
})

const themes = [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]
const targets = [{ value: "email", label: "Email link" }, { value: "notes", label: "Notes" }]

const FileArea = Html.component({
  name: "FileArea",
  props: Schema.Struct({ tabStop: Schema.optional(Schema.Boolean) }),
  model: Schema.Struct({
    open: Schema.Boolean,
    share: Schema.Boolean,
    hidden: Schema.Boolean,
    preview: Schema.Boolean,
    theme: Schema.String,
    picked: Schema.Array(Schema.String)
  }),
  message: Message
}).make({
  init: () => ({ open: false, share: false, hidden: false, preview: false, theme: "light", picked: [] }),
  update: {
    RequestedOpenFileMenu: ($) => $.evolve({ open: true }),
    RequestedCloseFileMenu: ($) => $.evolve({ open: false, share: false }),
    RequestedOpenShare: ($) => $.evolve({ share: true }),
    RequestedCloseShare: ($) => $.evolve({ share: false }),
    PickedItem: ($, { checked, value }) => {
      if (value === "hidden") return $.evolve({ hidden: checked === true })
      if (value === "preview") return $.evolve({ preview: checked === true })
      if (themes.some((theme) => theme.value === value)) return $.evolve({ theme: value })
      return $.evolve({ picked: [...$.model.picked, value] })
    }
  },
  view: (h, model) => {
    const reports = {
      Picked: ({ checked, value }: { readonly value: string; readonly checked?: boolean | undefined }) =>
        Message.PickedItem({ checked, value }),
      Highlighted: () => undefined,
      Settled: () => undefined
    }
    return h.div.class("flex h-[36rem] flex-col items-center justify-center").children(
      ContextMenu(h, {
        props: {
          ...contextMenuDefaults,
          open: model.open,
          items: [
            { value: "copy", label: "Copy" },
            { value: "paste", label: "Paste", disabled: true },
            { value: "hidden", label: "Show hidden files", checked: model.hidden },
            { value: "preview", label: "Preview", checked: model.preview },
            ...themes.map((theme) => ({ ...theme, checked: theme.value === model.theme })),
            { value: "share", label: "Share" },
            { value: "docs", label: "Docs" },
            { value: "delete", label: "Delete" }
          ]
        },
        onEmit: {
          ...reports,
          RequestedOpen: () => Message.RequestedOpenFileMenu(),
          RequestedClose: () => Message.RequestedCloseFileMenu()
        },
        view: (contextMenu) =>
          h.div.children(
            ContextMenuTrigger(h, contextMenu, {
              class: "flex h-32 w-96 items-center justify-center rounded-lg border border-dashed",
              element: h.props.tabStop === true ? h.div.attr("tabindex", "0") : undefined
            }).children("Right click here"),
            ContextMenuPopup(h, contextMenu)?.children(
              ContextMenuItem(h, contextMenu, { value: "copy" }).children("Copy"),
              ContextMenuItem(h, contextMenu, { value: "paste" }).children("Paste"),
              ContextMenuSeparator(h, contextMenu),
              ContextMenuCheckboxItem(h, contextMenu, { value: "hidden" }).children("Show hidden files"),
              ContextMenuCheckboxItem(h, contextMenu, { value: "preview", variant: "switch" }).children("Preview"),
              ContextMenuRadioGroup(h, contextMenu).children(
                themes.map(({ label, value }) => ContextMenuRadioItem(h, contextMenu, { value }).children(label))
              ),
              Menu(h, {
                props: { ...contextMenuSubDefaults, open: model.share, items: targets, parentItem: "share" },
                onEmit: {
                  ...reports,
                  RequestedOpen: () => Message.RequestedOpenShare(),
                  RequestedClose: () => Message.RequestedCloseShare(),
                  RequestedQuery: () => undefined
                },
                view: (submenu) =>
                  h.div.children(
                    ContextMenuSubTrigger(h, contextMenu, submenu, { value: "share" }).children("Share"),
                    ContextMenuSubPopup(h, submenu)?.children(
                      targets.map(({ label, value }) => ContextMenuItem(h, submenu, { value }).children(label))
                    )
                  )
              }),
              ContextMenuLinkItem(h, contextMenu, { value: "docs", href: "#docs" }).children("Docs"),
              ContextMenuItem(h, contextMenu, { value: "delete", variant: "destructive" }).children("Delete")
            )
          )
      }),
      h.output.children(model.picked.join(",")),
      h.button.id("after").children("After")
    )
  }
})

describe("context-menu", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    window.history.replaceState(null, "", window.location.pathname + window.location.search)
  })

  const bySlot = (slot: string) => document.querySelector<HTMLElement>(`[data-slot=${slot}]`)
  const popup = () => bySlot("context-menu-popup")
  const submenu = () => bySlot("context-menu-sub-content")
  const trigger = () => bySlot("context-menu-trigger")!
  const item = (label: string) =>
    Array.from(document.querySelectorAll<HTMLElement>("[role^=menuitem]")).find((node) => node.textContent === label)!
  const picked = () => document.querySelector("output")!.textContent
  const highlights = (label: string) =>
    vi.waitFor(() => {
      expect(item(label).hasAttribute("data-highlighted")).toBe(true)
      expect(document.activeElement).toBe(item(label))
    })
  const opens = async () => {
    await vi.waitFor(() => expect(popup()?.matches(":popover-open *")).toBe(true))
    await mounted!.settle()
  }
  const closes = () => vi.waitFor(() => expect(popup()).toBeNull())
  const picks = (values: string) => vi.waitFor(() => expect(picked()).toBe(values))
  const open = async (position = { x: 200, y: 40 }) => {
    await userEvent.click(trigger(), { button: "right", position })
    await opens()
  }
  // The area takes no focus unless its own element does.
  const openWithKeyboard = async () => {
    await userEvent.tab()
    expect(document.activeElement).toBe(trigger())
    await userEvent.keyboard("{Shift>}{F10}{/Shift}")
    await opens()
    await highlights("Copy")
  }

  it("opens below the pointer on a right click, and closes by Escape, a press outside and an item", async () => {
    mounted = await mount(FileArea, {})
    await userEvent.click(trigger())
    await mounted.settle()
    expect(popup()).toBeNull()

    await open({ x: 200, y: 40 })
    await vi.waitFor(() => {
      const area = trigger().getBoundingClientRect()
      const box = popup()!.getBoundingClientRect()
      expect(box.width).toBeGreaterThanOrEqual(128)
      expect(Math.abs(box.top - (area.top + 40 + 4))).toBeLessThanOrEqual(1)
      expect(Math.abs(box.left + box.width / 2 - (area.left + 200))).toBeLessThanOrEqual(1)
    })
    expect(trigger().hasAttribute("data-popup-open")).toBe(true)

    await userEvent.keyboard("{Escape}")
    await closes()

    await open()
    await userEvent.click(document.body, { force: true, position: { x: 5, y: 5 } })
    await closes()

    await open()
    await userEvent.click(item("Copy"))
    await closes()
    await picks("copy")
  })

  it("opens from the keyboard, moves with the arrow keys and typing, and picks with Enter", async () => {
    mounted = await mount(FileArea, { tabStop: true })
    await openWithKeyboard()
    await userEvent.keyboard("{ArrowUp}")
    await highlights("Delete")
    await userEvent.keyboard("{ArrowDown}")
    await highlights("Copy")
    await userEvent.keyboard("{ArrowDown}")
    await highlights("Paste")
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(popup()).not.toBeNull()
    await userEvent.keyboard("{End}")
    await highlights("Delete")
    await userEvent.keyboard("{Home}")
    await highlights("Copy")
    await userEvent.keyboard("de")
    await highlights("Delete")
    await userEvent.keyboard("{Enter}")
    await closes()
    await picks("delete")
  })

  it("the area is no tab stop, and shows no ring once the menu closes", async () => {
    mounted = await mount(FileArea, {})
    await open()
    await userEvent.keyboard("{ArrowDown}")
    await highlights("Copy")
    await userEvent.keyboard("{Escape}")
    await closes()
    await mounted.settle()
    expect(trigger().hasAttribute("tabindex")).toBe(false)
    expect(trigger().matches(":focus")).toBe(false)
    expect(getComputedStyle(trigger()).outlineStyle).toBe("none")
    await userEvent.tab()
    expect(document.activeElement).toBe(document.querySelector("#after"))
  })

  it("toggles checkbox and switch items and chooses radio items, staying open", async () => {
    mounted = await mount(FileArea, {})
    await open()
    const checked = (label: string) => item(label).getAttribute("aria-checked")

    expect(item("Show hidden files").querySelector("svg")).toBeNull()
    await userEvent.click(item("Show hidden files"))
    await vi.waitFor(() => expect(checked("Show hidden files")).toBe("true"))
    expect(item("Show hidden files").querySelector("svg")!.getBoundingClientRect().width).toBeGreaterThan(0)

    const thumb = () => item("Preview").querySelector("span[aria-hidden] > span")!.getBoundingClientRect().left
    const off = thumb()
    await userEvent.click(item("Preview"))
    await vi.waitFor(() => expect(checked("Preview")).toBe("true"))
    await vi.waitFor(() => expect(thumb()).toBeGreaterThan(off))

    await userEvent.click(item("Dark"))
    await vi.waitFor(() => expect(checked("Dark")).toBe("true"))
    expect(checked("Light")).toBe("false")
    expect(item("Light").querySelector("svg")).toBeNull()
    expect(popup()).not.toBeNull()
  })

  it("opens a submenu with the keyboard, goes back, and picks from it", async () => {
    mounted = await mount(FileArea, { tabStop: true })
    await openWithKeyboard()
    await userEvent.keyboard("sha")
    await highlights("Share")
    await userEvent.keyboard("{ArrowRight}")
    await highlights("Email link")
    await vi.waitFor(() => {
      const box = submenu()!.getBoundingClientRect()
      const anchor = item("Share").getBoundingClientRect()
      expect(box.left).toBeCloseTo(anchor.right, 0)
      expect(box.top).toBeCloseTo(anchor.top - 5, 0)
    })
    await userEvent.keyboard("{ArrowLeft}")
    await vi.waitFor(() => expect(submenu()).toBeNull())
    await highlights("Share")
    await userEvent.keyboard("{Enter}")
    await highlights("Email link")
    await userEvent.keyboard("{ArrowDown}")
    await highlights("Notes")
    await userEvent.keyboard("{Enter}")
    await closes()
    await picks("notes")
  })

  it("opens a submenu under the mouse, and follows a link", async () => {
    mounted = await mount(FileArea, {})
    await open()
    await userEvent.hover(item("Copy"))
    await vi.waitFor(() => expect(item("Copy").hasAttribute("data-highlighted")).toBe(true))
    await userEvent.hover(item("Share"))
    await vi.waitFor(() => expect(submenu()).not.toBeNull())
    await userEvent.click(item("Email link"))
    await closes()
    await picks("email")

    await open()
    await userEvent.click(item("Docs"))
    await closes()
    await vi.waitFor(() => expect(window.location.hash).toBe("#docs"))
  })

  // coss's context menu has no enter or exit transition of its own, only its switch moves.
  it("with motion on: shows and goes at once, and slides the switch", async () => {
    mounted = await mount(FileArea, {}, { motion: true })
    await userEvent.click(trigger(), { button: "right" })
    await vi.waitFor(() => expect(popup()?.hasAttribute("data-open")).toBe(true))
    expect(popup()!.getAnimations({ subtree: true })).toEqual([])
    await opens()

    const track = item("Preview").querySelector<HTMLElement>("span[aria-hidden]")!
    const moved: Array<string> = []
    for (const target of [track, track.firstElementChild!]) {
      target.addEventListener("transitionrun", (event) => moved.push((event as TransitionEvent).propertyName))
    }
    await userEvent.click(item("Preview"))
    await vi.waitFor(() => {
      expect(moved).toContain("translate")
      expect(moved).toContain("background-color")
    })
    expect(item("Preview").querySelector("span[aria-hidden]")).toBe(track)

    await userEvent.keyboard("{Escape}")
    await closes()
  })

  it("the area is a tab stop with a `tabindex` of its own, on its element or chained", async () => {
    const Areas = Html.component({ name: "Areas", model: Schema.Struct({}), message: Schema.Never }).make({
      init: () => ({}),
      update: ($) => $.model,
      view: (h) =>
        h.div.children(
          ["none", "element", "chained", "both"].map((how) =>
            ContextMenu(h, {
              key: how,
              props: { ...contextMenuDefaults, open: false, items: [] },
              onEmit: {
                Highlighted: () => undefined,
                Picked: () => undefined,
                RequestedClose: () => undefined,
                RequestedOpen: () => undefined,
                Settled: () => undefined
              },
              view: (contextMenu) => {
                const element = how === "element" || how === "both" ? h.div.attr("tabindex", "0") : undefined
                const area = ContextMenuTrigger(h, contextMenu, { element }).id(how).children(how)
                return how === "chained" ? area.attr("tabindex", "0") : how === "both" ? area.attr("tabindex", "-1") : area
              }
            })
          )
        )
    })
    mounted = await mount(Areas)
    const tabIndex = (id: string) => document.querySelector(`#${id}`)!.getAttribute("tabindex")
    expect(["none", "element", "chained", "both"].map(tabIndex)).toEqual([null, "0", "0", "-1"])
  })
})
