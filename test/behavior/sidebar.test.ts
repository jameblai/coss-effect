import { Schema } from "effect"
import { type Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible } from "effect/ui/kit"
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { SearchIcon } from "#lib/icons"
import { CollapsibleContent, CollapsibleRoot } from "#ui/collapsible"
import { Kbd } from "#ui/kbd"
import {
  Sidebar,
  SidebarContent,
  SidebarContext,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar
} from "#ui/sidebar"
import { mount, type Mounted } from "../support/mount.ts"

const Side = Schema.Literals(["left", "right"])

const NavMessage = UiSchema.TaggedEnum({
  ClickedPage: { page: Schema.String },
  ClickedCollapse: {}
})

// The sidebar as a component of its own: it draws its parts, reads the state and changes it from `update`.
const Nav = Html.component({
  name: "Nav",
  props: Schema.Struct({ collapsible: Schema.Literals(["offcanvas", "icon"]), side: Side }),
  model: Schema.Struct({ page: Schema.String }),
  message: NavMessage,
  reads: { sidebar: SidebarContext }
}).make({
  init: () => ({ page: "Home" }),
  update: {
    ClickedPage: ($, { page }) =>
      $.evolve({ page }).send(SidebarContext, { _tag: "RequestedOpenMobile", open: false }),
    ClickedCollapse: ($) => $.send(SidebarContext, { _tag: "RequestedOpen", open: false })
  },
  view: (h, model) =>
    useSidebar(h, {
      view: (sidebar) =>
        h.div.class("contents").children(
          Sidebar(h, sidebar, { collapsible: h.props.collapsible, side: h.props.side })?.children(
            SidebarContent(h, {
              children: [
                SidebarGroup(h).children(
                  SidebarMenu(h).children(
                    ["Home", "Inbox"].map((page) =>
                      SidebarMenuItem(h).children(
                        SidebarMenuButton(h, sidebar, { isActive: model.page === page, tooltip: page })
                          .on("click", NavMessage.ClickedPage({ page }))
                          .children(SearchIcon(h), h.span.children(page))
                      )
                    ),
                    // A button drawn by another component's closure shows its tooltip too.
                    SidebarMenuItem(h).children(
                      Collapsible(h, {
                        props: { open: true },
                        onEmit: () => undefined,
                        view: (collapsible) =>
                          CollapsibleRoot(h, collapsible).children(
                            CollapsibleContent(h, collapsible)?.children(
                              SidebarMenuButton(h, sidebar, {
                                element: h.a.attr("href", "#team").id("team"),
                                tooltip: { children: "Team", side: "bottom" }
                              }).children(SearchIcon(h), h.span.children("Team"))
                            )
                          )
                      })
                    ),
                    SidebarMenuItem(h).children(SidebarMenuSkeleton(h))
                  )
                ),
                sidebar.setOpenMobile(h.a.attrs({ href: "#help", id: "help" }), false).children("Help"),
                h.button.id("collapse").on("click", NavMessage.ClickedCollapse()).children("Collapse"),
                h.output.id("read").children(`${h.reads.sidebar.state} ${h.reads.sidebar.isMobile}`)
              ]
            }),
            SidebarRail(h, sidebar)
          )
        )
    })
})

const AppMessage = UiSchema.TaggedEnum({
  ChangedSidebar: { open: Schema.Boolean },
  PressedTrigger: {}
})

const App = Html.component({
  name: "App",
  props: Schema.Struct({
    collapsible: Schema.Literals(["offcanvas", "icon"]),
    side: Side,
    defaultOpen: Schema.Boolean,
    control: Schema.Literals(["none", "stores", "refuses"])
  }),
  model: Schema.Struct({ open: Schema.Boolean, changes: Schema.Array(Schema.Boolean), presses: Schema.Number }),
  message: AppMessage
}).make({
  init: ({ props }) => ({ open: props.defaultOpen, changes: [], presses: 0 }),
  update: {
    ChangedSidebar: ($, { open }) =>
      $.evolve({ changes: [...$.model.changes, open], open: $.props.control === "refuses" ? $.model.open : open }),
    PressedTrigger: ($) => $.evolve({ presses: $.model.presses + 1 })
  },
  view: (h, model) =>
    SidebarProvider(h, {
      defaultOpen: h.props.defaultOpen,
      open: h.props.control === "none" ? undefined : model.open,
      onOpenChange: (open) => AppMessage.ChangedSidebar({ open }),
      children: (sidebar) => [
        Nav(h, { props: { collapsible: h.props.collapsible, side: h.props.side } }),
        SidebarInset(h).children(
          SidebarTrigger(h, sidebar, { onPress: AppMessage.PressedTrigger() }),
          sidebar.setOpen(h.button.id("expand"), true).children("Expand"),
          h.input.attr("aria-label", "Note"),
          h.output.id("changes").children(`${model.changes.join(",")} ${model.presses}`)
        )
      ]
    })
})

const TeamsMessage = UiSchema.TaggedEnum({ ClickedRename: {}, ClickedOpen: {} })

// Menu buttons whose tooltips have the same text: in the sidebar's own view, and in a collapsible's.
const Teams = Html.component({
  name: "Teams",
  model: Schema.Struct({ unread: Schema.Number, open: Schema.Boolean }),
  message: TeamsMessage
}).make({
  init: () => ({ unread: 1, open: false }),
  update: {
    ClickedRename: ($) => $.evolve({ unread: $.model.unread + 1 }),
    ClickedOpen: ($) => $.evolve({ open: !$.model.open })
  },
  view: (h, model) =>
    SidebarProvider(h, {
      defaultOpen: false,
      children: (sidebar) => {
        const settings = () =>
          SidebarMenuItem(h).children(
            SidebarMenuButton(h, sidebar, { tooltip: "Settings" }).children(SearchIcon(h), h.span.children("Settings"))
          )
        return [
          Sidebar(h, sidebar, { collapsible: "icon" })?.children(
            SidebarGroup(h).children(SidebarMenu(h).children(
              settings(),
              settings(),
              h.li.children(
                Collapsible(h, {
                  props: { open: model.open },
                  onEmit: () => undefined,
                  view: (collapsible) =>
                    CollapsibleRoot(h, collapsible).children(
                      h.ul.children(settings()),
                      CollapsibleContent(h, collapsible)?.children("More")
                    )
                })
              ),
              SidebarMenuItem(h).children(
                SidebarMenuButton(h, sidebar, {
                  element: h.a.attr("href", "#inbox"),
                  tooltip: {
                    children: [h.span.children(`Inbox, ${model.unread} new`), Kbd(h).children("I")],
                    element: h.div.attr("data-testid", "inbox-tooltip")
                  }
                }).children(SearchIcon(h), h.span.children("Inbox"))
              )
            ))
          ),
          SidebarInset(h).children(
            h.button.attr("id", "rename").on("click", TeamsMessage.ClickedRename()).children("Rename"),
            h.button.attr("id", "open").on("click", TeamsMessage.ClickedOpen()).children("Open")
          )
        ]
      }
    })
})

const props = (options: Partial<{
  collapsible: "offcanvas" | "icon"
  side: "left" | "right"
  defaultOpen: boolean
  control: "none" | "stores" | "refuses"
}> = {}) => ({ collapsible: "offcanvas", side: "left", defaultOpen: true, control: "none", ...options })

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)
const byId = (id: string) => document.getElementById(id)!
const state = () => document.querySelector("[data-slot=sidebar][data-state]")?.getAttribute("data-state")
const menuButton = (index: number) => document.querySelectorAll<HTMLElement>("[data-slot=sidebar-menu-button]")[index]!
const cookie = () => /(?:^|; )sidebar_state=([^;]*)/.exec(document.cookie)?.[1]

describe("sidebar", () => {
  let mounted: Mounted | undefined
  const clearCookie = () => {
    document.cookie = "sidebar_state=; path=/; max-age=0"
  }
  beforeEach(clearCookie)
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    clearCookie()
    await page.viewport(1280, 800)
  })

  const becomes = (expected: string) => vi.waitFor(() => expect(state()).toBe(expected))

  it("needs a provider above a component that draws or reads it, and nothing once it has one", () => {
    expectTypeOf<Component.Requirements<typeof Nav>>().not.toBeNever()
    expectTypeOf<Component.Requirements<typeof App>>().toBeNever()
  })

  it("collapses and expands from the trigger, the rail, the shortcut and the caller's own buttons", async () => {
    mounted = await mount(App, props())
    expect(state()).toBe("expanded")
    expect(slot("sidebar-container")!.getBoundingClientRect()).toMatchObject({ left: 0, width: 256, height: 800 })
    expect(slot("sidebar-inset")!.getBoundingClientRect().left).toBe(256)
    // Mounting tells nobody: only a change does.
    expect(cookie()).toBeUndefined()

    await userEvent.click(slot("sidebar-trigger")!)
    await becomes("collapsed")
    expect(slot("sidebar-container")!.getBoundingClientRect().right).toBe(0)
    expect(slot("sidebar-inset")!.getBoundingClientRect().left).toBe(0)
    expect(cookie()).toBe("false")
    expect(byId("changes").textContent).toBe("false 1")

    await userEvent.click(byId("expand"))
    await becomes("expanded")
    expect(cookie()).toBe("true")

    await userEvent.click(slot("sidebar-rail")!)
    await becomes("collapsed")

    await userEvent.keyboard("{Control>}b{/Control}")
    await becomes("expanded")
    document.querySelector<HTMLElement>("input")!.focus()
    await userEvent.keyboard("{Meta>}b{/Meta}")
    await becomes("collapsed")
    await userEvent.keyboard("b")
    expect(state()).toBe("collapsed")
    expect(document.querySelector("input")!.value).toBe("b")

    await userEvent.keyboard("{Control>}b{/Control}")
    await becomes("expanded")
    await userEvent.click(byId("collapse"))
    await becomes("collapsed")
    expect(byId("read").textContent).toBe("collapsed false")
    expect(byId("changes").textContent).toBe("false,true,false,true,false,true,false 1")
  })

  it("starts collapsed with `defaultOpen: false`, on the right", async () => {
    mounted = await mount(App, props({ defaultOpen: false, side: "right", collapsible: "icon" }))
    expect(state()).toBe("collapsed")
    expect(slot("sidebar-container")!.getBoundingClientRect()).toMatchObject({ right: 1280, width: 48 })
    await userEvent.click(slot("sidebar-rail")!)
    await becomes("expanded")
    expect(slot("sidebar-container")!.getBoundingClientRect()).toMatchObject({ right: 1280, width: 256 })
  })

  it("follows `open` when the caller holds it, and stays put when the caller refuses", async () => {
    mounted = await mount(App, props({ control: "stores" }))
    await userEvent.click(slot("sidebar-trigger")!)
    await becomes("collapsed")
    await userEvent.click(slot("sidebar-trigger")!)
    await becomes("expanded")
    await mounted.unmount()

    mounted = await mount(App, props({ control: "refuses" }))
    for (let press = 1; press <= 2; press++) {
      await userEvent.click(slot("sidebar-trigger")!)
      await vi.waitFor(() => expect(byId("changes").textContent).toBe(`${"false,".repeat(press).slice(0, -1)} ${press}`))
      expect(state()).toBe("expanded")
    }
  })

  for (const [collapsible, property] of [["offcanvas", "left"], ["icon", "width"]] as const) {
    it(`slides when it collapses, ${collapsible}`, async () => {
      mounted = await mount(App, props({ collapsible }), { motion: true })
      const ran: Array<string> = []
      const onRun = (event: TransitionEvent) =>
        ran.push(`${(event.target as Element).getAttribute("data-slot")} ${event.propertyName}`)
      const ended = vi.fn()
      const onEnd = (event: TransitionEvent) => {
        if (event.target === slot("sidebar-gap")) ended()
      }
      document.addEventListener("transitionrun", onRun)
      document.addEventListener("transitionend", onEnd)
      try {
        for (const width of [collapsible === "icon" ? 48 : 0, 256]) {
          ran.length = 0
          ended.mockClear()
          await userEvent.click(slot("sidebar-trigger")!)
          await vi.waitFor(() => expect(ended).toHaveBeenCalled())
          expect(ran).toEqual(expect.arrayContaining(["sidebar-gap width", `sidebar-container ${property}`]))
          await vi.waitFor(() => expect(slot("sidebar-gap")!.getBoundingClientRect().width).toBe(width))
        }
      } finally {
        document.removeEventListener("transitionrun", onRun)
        document.removeEventListener("transitionend", onEnd)
      }
    })
  }

  describe("menu button tooltip", () => {
    const popup = () => slot("tooltip-popup")
    const shows = async (text: string) => {
      await vi.waitFor(() => expect(popup()?.textContent).toBe(text), { timeout: 3000 })
      await mounted!.settle()
      expect(popup()!.checkVisibility()).toBe(true)
    }

    it("names a collapsed button on hover and on focus", async () => {
      mounted = await mount(App, props({ collapsible: "icon", defaultOpen: false }))
      expect(popup()).toBeNull()
      await userEvent.hover(menuButton(0))
      await shows("Home")
      expect(menuButton(0).hasAttribute("data-popup-open")).toBe(true)
      expect(menuButton(1).hasAttribute("data-popup-open")).toBe(false)
      const box = popup()!.getBoundingClientRect()
      const anchor = menuButton(0).getBoundingClientRect()
      expect(box.left).toBeCloseTo(anchor.right + 4, 0)
      expect(Math.abs(box.top + box.height / 2 - (anchor.top + anchor.height / 2))).toBeLessThanOrEqual(1)

      await userEvent.hover(menuButton(1))
      await shows("Inbox")
      await userEvent.hover(slot("sidebar-inset")!)
      await vi.waitFor(() => expect(popup()).toBeNull())

      await userEvent.keyboard("{Shift}")
      menuButton(0).focus()
      await shows("Home")
      await userEvent.keyboard("{Escape}")
      await vi.waitFor(() => expect(popup()).toBeNull())
      await userEvent.keyboard("{Tab}")
      await shows("Inbox")
      await userEvent.keyboard("{Enter}")
      await vi.waitFor(() => expect(popup()).toBeNull())
      expect(menuButton(1).getAttribute("data-active")).toBe("true")
    })

    it("takes its own side, on a link inside a collapsible", async () => {
      mounted = await mount(App, props({ collapsible: "icon", defaultOpen: false }))
      await userEvent.hover(byId("team"))
      await shows("Team")
      expect(popup()!.getBoundingClientRect().top).toBeCloseTo(byId("team").getBoundingClientRect().bottom + 4, 0)
    })

    it("shows beside the button it is for, among buttons with the same text", async () => {
      mounted = await mount(Teams)
      const ids = () => Array.from(document.querySelectorAll("[data-slot=sidebar-menu-button]"), ({ id }) => id)
      const before = ids()
      expect(new Set(before).size).toBe(4)
      for (const index of [2, 0, 1]) {
        await userEvent.hover(menuButton(index))
        await vi.waitFor(() => expect(menuButton(index).hasAttribute("data-popup-open")).toBe(true), { timeout: 3000 })
        await shows("Settings")
        expect(document.querySelectorAll("[data-popup-open]")).toHaveLength(1)
        const box = popup()!.getBoundingClientRect()
        const anchor = menuButton(index).getBoundingClientRect()
        expect(box.left).toBeCloseTo(anchor.right + 4, 0)
        expect(Math.abs(box.top + box.height / 2 - (anchor.top + anchor.height / 2))).toBeLessThanOrEqual(1)
      }
      // The collapsible draws its button again by itself as it opens, and the ids stay.
      await userEvent.click(byId("open"))
      await vi.waitFor(() => expect(slot("collapsible-panel")?.textContent).toBe("More"))
      await mounted.settle()
      expect(ids()).toEqual(before)
      expect(new Set(ids()).size).toBe(4)
      await userEvent.click(byId("rename"))
      await mounted.settle()
      expect(ids()).toEqual(before)
    })

    it("draws more than a text, and follows it while it shows", async () => {
      mounted = await mount(Teams)
      await userEvent.hover(menuButton(3))
      await shows("Inbox, 1 newI")
      expect(popup()!.dataset["testid"]).toBe("inbox-tooltip")
      expect(popup()!.querySelector("[data-slot=kbd]")!.textContent).toBe("I")
      const id = menuButton(3).id
      byId("rename").click()
      await vi.waitFor(() => expect(popup()?.textContent).toBe("Inbox, 2 newI"))
      expect(menuButton(3).id).toBe(id)
      expect(menuButton(3).hasAttribute("data-popup-open")).toBe(true)
    })

    it("shows nothing beside an expanded sidebar", async () => {
      mounted = await mount(App, props({ collapsible: "icon" }))
      await userEvent.hover(menuButton(0))
      await vi.waitFor(() => expect(menuButton(0).hasAttribute("data-popup-open")).toBe(true), { timeout: 3000 })
      expect(popup()?.checkVisibility() ?? false).toBe(false)
    })
  })

  it("keeps a skeleton's random width between 50% and 90% through renders", async () => {
    mounted = await mount(App, props())
    const width = () =>
      document.querySelector<HTMLElement>("[data-sidebar=menu-skeleton-text]")!.style.getPropertyValue("--skeleton-width")
    const before = width()
    expect(Number.parseInt(before)).toBeGreaterThanOrEqual(50)
    expect(Number.parseInt(before)).toBeLessThan(90)
    await userEvent.click(menuButton(1))
    await vi.waitFor(() => expect(menuButton(1).getAttribute("data-active")).toBe("true"))
    expect(width()).toBe(before)
  })

  describe("on a narrow screen", () => {
    const sheet = () => document.querySelector<HTMLElement>("[data-mobile=true]")
    const closed = () => vi.waitFor(() => expect(sheet()).toBeNull())
    const openSheet = async () => {
      await userEvent.click(slot("sidebar-trigger")!)
      await vi.waitFor(() => expect(sheet()?.contains(document.activeElement)).toBe(true))
      await mounted!.settle()
    }

    it("is a sheet that opens from the trigger and closes on Escape, an outside press and a followed link", async () => {
      await page.viewport(400, 800)
      mounted = await mount(App, props())
      expect(slot("sidebar")).toBeNull()

      const closings = [
        () => userEvent.keyboard("{Escape}"),
        () => userEvent.click(slot("sheet-viewport")!, { position: { x: 380, y: 400 } }),
        () => userEvent.click(byId("help")),
        () => userEvent.click(menuButton(1)),
        () => userEvent.keyboard("{Control>}b{/Control}")
      ]
      for (const close of closings) {
        await openSheet()
        expect(sheet()!.getBoundingClientRect()).toMatchObject({ left: 0, width: 288, height: 800 })
        expect(byId("read").textContent).toBe("expanded true")
        await close()
        await closed()
        await vi.waitFor(() => expect(document.activeElement).toBe(slot("sidebar-trigger")))
      }
      // The sheet isn't the sidebar's own open state.
      expect(byId("changes").textContent).toBe(" 5")
      expect(cookie()).toBeUndefined()

      await userEvent.keyboard("{Control>}b{/Control}")
      await vi.waitFor(() => expect(sheet()).not.toBeNull())
    })

    it("never draws the wide sidebar, 790px wide", async () => {
      await page.viewport(790, 800)
      // Whatever the first render draws and takes out again before a paint gets its attributes all the same.
      const written = vi.spyOn(Element.prototype, "setAttribute")
      try {
        mounted = await mount(App, props())
        const slots = written.mock.calls.filter(([name]) => name === "data-slot").map(([, value]) => value)
        expect(slots).toContain("sidebar-wrapper")
        expect(slots).not.toContain("sidebar-container")
      } finally {
        written.mockRestore()
      }
      expect(slot("sidebar")).toBeNull()
    })

    it("gives way to the sidebar when the screen widens to 800px, and comes back", async () => {
      await page.viewport(799, 800)
      mounted = await mount(App, props())
      expect(slot("sidebar")).toBeNull()
      await openSheet()
      await page.viewport(800, 800)
      await vi.waitFor(() => expect(slot("sidebar-container")!.checkVisibility()).toBe(true))
      expect(sheet()).toBeNull()
      // The page takes presses again.
      await userEvent.click(slot("sidebar-trigger")!)
      await becomes("collapsed")
      await page.viewport(799, 800)
      await vi.waitFor(() => expect(sheet()).not.toBeNull())
    })

    for (const [side, offset] of [["left", "-32px"], ["right", "32px"]] as const) {
      it(`slides and fades in from and out to the ${side}`, async () => {
        await page.viewport(400, 800)
        mounted = await mount(App, props({ side }), { motion: true })
        // What the sheet looks like as it enters the document, before it is painted.
        const entered: Array<Record<string, unknown>> = []
        const ending: Array<boolean> = []
        const observer = new MutationObserver(() => {
          const element = sheet()
          if (element === null) return
          if (entered.length === 0) {
            const { opacity, translate } = getComputedStyle(element)
            entered.push({ starting: element.hasAttribute("data-starting-style"), opacity, translate })
          }
          if (element.hasAttribute("data-ending-style")) ending.push(element.hasAttribute("data-closed"))
        })
        observer.observe(document.body, { attributes: true, childList: true, subtree: true })
        try {
          await userEvent.click(slot("sidebar-trigger")!)
          await vi.waitFor(() => expect(entered).toEqual([{ starting: true, opacity: "0", translate: offset }]))
          await vi.waitFor(() =>
            expect(getComputedStyle(sheet()!)).toMatchObject({ opacity: "1", translate: "none" })
          )
          await userEvent.keyboard("{Escape}")
          await closed()
          expect(ending[0]).toBe(true)
        } finally {
          observer.disconnect()
        }
      })
    }
  })

  it("draws one sidebar on each side, each from its own `useSidebar`", async () => {
    const Both = Html.component({ name: "Both", model: Schema.Null, message: Schema.Never }).make({
      init: () => null,
      update: ($) => $.model,
      view: (h) =>
        SidebarProvider(h, {
          children: (sidebar) => [
            ...(["left", "right"] as const).map((side) =>
              useSidebar(h, {
                key: side,
                view: (own) => h.div.class("contents").children(Sidebar(h, own, { side })?.children(side))
              })
            ),
            SidebarInset(h).children(SidebarTrigger(h, sidebar))
          ]
        })
    })
    mounted = await mount(Both)
    const boxes = () =>
      Array.from(document.querySelectorAll("[data-slot=sidebar-container]"), (element) => {
        const { left, right } = element.getBoundingClientRect()
        return [left, right]
      })
    expect(boxes()).toEqual([[0, 256], [1024, 1280]])
    await userEvent.click(slot("sidebar-trigger")!)
    await vi.waitFor(() => expect(boxes()).toEqual([[-256, 0], [1280, 1536]]))
  })
})
