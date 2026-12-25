import { SearchIcon } from "#lib/icons"
import { CollapsibleContent, CollapsibleRoot } from "#ui/collapsible"
import { MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import {
  Sidebar,
  SidebarContent,
  SidebarContext,
  SidebarGroup,
  SidebarGroupAction,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar
} from "#ui/sidebar"
import { Schema } from "effect"
import { type Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible, Menu } from "effect/ui/kit"
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

// Long enough for a machine that is busy with other tests.
const until = <A>(check: () => A): Promise<A> => vi.waitFor(check, { timeout: 8000 })

const Side = Schema.Literals(["left", "right"])

const NavMessage = UiSchema.TaggedEnum({
  ClickedPage: { page: Schema.String },
  ClickedCollapse: {}
})

// The sidebar as a component of its own: it draws its parts, reads the state and changes it from `update`.
const Nav = Html.component({
  name: "Nav",
  props: Schema.Struct({ collapsible: Schema.Literals(["offcanvas", "icon", "none"]), side: Side }),
  model: Schema.Struct({ page: Schema.String }),
  message: NavMessage,
  reads: { sidebar: SidebarContext }
}).make({
  init: () => ({ page: "Home" }),
  update: {
    ClickedPage: ($, { page }) => $.evolve({ page }).send(SidebarContext, { _tag: "RequestedOpenMobile", open: false }),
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
                                tooltip: "Team"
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
    collapsible: Schema.Literals(["offcanvas", "icon", "none"]),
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

const TeamsMessage = UiSchema.TaggedEnum({ RequestedOpenMenu: { open: Schema.Boolean } })

// Two buttons whose tooltips have the same text, and one that opens a menu.
const Teams = Html.component({
  name: "Teams",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: TeamsMessage
}).make({
  init: () => ({ open: false }),
  update: { RequestedOpenMenu: ($, { open }) => $.evolve({ open }) },
  view: (h, model) =>
    SidebarProvider(h, {
      defaultOpen: false,
      children: (sidebar) => [
        Sidebar(h, sidebar, { collapsible: "icon" })?.children(
          SidebarGroup(h).children(
            SidebarMenu(h).children(
              ["design", "sales"].map((team) =>
                SidebarMenuItem(h).children(
                  SidebarMenuButton(h, sidebar, { element: h.button.id(team), tooltip: "Settings" })
                    .children(SearchIcon(h), h.span.children("Settings"))
                )
              ),
              Menu(h, {
                props: { open: model.open, items: [{ value: "rename", label: "Rename" }] },
                onEmit: (event) =>
                  event._tag === "RequestedOpen"
                    ? TeamsMessage.RequestedOpenMenu({ open: true })
                    : event._tag === "RequestedClose"
                    ? TeamsMessage.RequestedOpenMenu({ open: false })
                    : undefined,
                view: (menu) =>
                  SidebarMenuItem(h).children(
                    SidebarMenuButton(h, sidebar, { element: MenuTrigger(h, menu), tooltip: "Projects" })
                      .children(SearchIcon(h), h.span.children("Projects")),
                    MenuPopup(h, menu).children(MenuItem(h, menu, { value: "rename" }).children("Rename"))
                  )
              })
            )
          )
        ),
        SidebarInset(h)
      ]
    })
})

const ProjectsMessage = UiSchema.TaggedEnum({ ClickedOpen: {}, ClickedAdd: {}, ReceivedMail: {} })

// Buttons with the same tooltip, each with an id of its own, in the sidebar's own view and in a collapsible's, and two whose text changes.
const Projects = Html.component({
  name: "Projects",
  model: Schema.Struct({ open: Schema.Boolean, projects: Schema.Array(Schema.String), unread: Schema.Number }),
  message: ProjectsMessage
}).make({
  init: () => ({ open: false, projects: ["b", "c"], unread: 1 }),
  update: {
    ClickedOpen: ($) => $.evolve({ open: !$.model.open }),
    ClickedAdd: ($) => $.evolve({ projects: ["a", ...$.model.projects] }),
    ReceivedMail: ($) => $.evolve({ unread: $.model.unread + 1 })
  },
  view: (h, model) =>
    SidebarProvider(h, {
      defaultOpen: false,
      children: (sidebar) => {
        const settings = (project: string) =>
          SidebarMenuItem(h).key(project).attr("data-project", project).children(
            SidebarMenuButton(h, sidebar, { element: h.button.id(`settings-${project}`), tooltip: "Settings" })
              .children(SearchIcon(h), h.span.children("Settings"))
          )
        const unread = `Inbox, ${model.unread} new`
        return [
          Sidebar(h, sidebar, { collapsible: "icon" })?.children(
            SidebarGroup(h).children(
              SidebarMenu(h).children(model.projects.map(settings)),
              Collapsible(h, {
                props: { open: model.open },
                onEmit: () => undefined,
                view: (collapsible) =>
                  CollapsibleRoot(h, collapsible).children(
                    h.ul.children(settings("nested")),
                    CollapsibleContent(h, collapsible)?.children("More")
                  )
              }),
              SidebarMenu(h).children(
                SidebarMenuItem(h).attr("data-project", "inbox").children(
                  SidebarMenuButton(h, sidebar, { tooltip: { children: unread, side: "bottom" } })
                    .children(SearchIcon(h), h.span.children("Inbox"))
                ),
                SidebarMenuItem(h).attr("data-project", "link").children(
                  SidebarMenuButton(h, sidebar, { element: h.a.attr("href", "#inbox"), tooltip: unread })
                    .children(SearchIcon(h), h.span.children("Inbox"))
                )
              )
            )
          ),
          SidebarInset(h).children(
            h.button.id("open").on("click", ProjectsMessage.ClickedOpen()).children("Open"),
            h.button.id("add").on("click", ProjectsMessage.ClickedAdd()).children("Add"),
            h.button.id("mail").on("click", ProjectsMessage.ReceivedMail()).children("Mail")
          )
        ]
      }
    })
})

const props = (options: Partial<{
  collapsible: "offcanvas" | "icon" | "none"
  side: "left" | "right"
  defaultOpen: boolean
  control: "none" | "stores" | "refuses"
}> = {}) => ({ collapsible: "offcanvas", side: "left", defaultOpen: true, control: "none", ...options })

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)
const byId = (id: string) => document.getElementById(id)!
const state = () => document.querySelector("[data-slot=sidebar][data-state]")?.getAttribute("data-state")
const menuButton = (index: number) => document.querySelectorAll<HTMLElement>("[data-sidebar=menu-button]")[index]!
const cookie = () => /(?:^|; )sidebar_state=([^;]*)/.exec(document.cookie)?.[1]

describe("sidebar", { timeout: 60_000 }, () => {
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

  const becomes = (expected: string) => until(() => expect(state()).toBe(expected))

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
    await until(() => expect(cookie()).toBe("false"))
    await until(() => expect(byId("changes").textContent).toBe("false 1"))

    await userEvent.click(byId("expand"))
    await becomes("expanded")
    await until(() => expect(cookie()).toBe("true"))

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
    await until(() => {
      expect(byId("read").textContent).toBe("collapsed false")
      expect(byId("changes").textContent).toBe("false,true,false,true,false,true,false 1")
    })
  })

  it("starts collapsed with `defaultOpen: false`, on the right", async () => {
    mounted = await mount(App, props({ defaultOpen: false, side: "right", collapsible: "icon" }))
    expect(state()).toBe("collapsed")
    expect(slot("sidebar-container")!.getBoundingClientRect()).toMatchObject({ right: 1280, width: 48 })
    await userEvent.click(slot("sidebar-rail")!)
    await becomes("expanded")
    await until(() =>
      expect(slot("sidebar-container")!.getBoundingClientRect()).toMatchObject({ right: 1280, width: 256 })
    )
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
      await until(() => expect(byId("changes").textContent).toBe(`${"false,".repeat(press).slice(0, -1)} ${press}`))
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
          await until(() => expect(ended).toHaveBeenCalled())
          expect(ran).toEqual(expect.arrayContaining(["sidebar-gap width", `sidebar-container ${property}`]))
          await until(() => expect(slot("sidebar-gap")!.getBoundingClientRect().width).toBe(width))
        }
      } finally {
        document.removeEventListener("transitionrun", onRun)
        document.removeEventListener("transitionend", onEnd)
      }
    })
  }

  describe("menu button tooltip", () => {
    const popup = () => slot("tooltip-popup")!
    const collapsed = props({ collapsible: "icon", defaultOpen: false })
    const leave = () => userEvent.hover(slot("sidebar-inset")!, { position: { x: 600, y: 600 } })
    const isHidden = () => until(() => expect(popup().checkVisibility()).toBe(false))
    /** Waits until the tooltip says `text`, 4px to the right of its button and level with it. */
    const shows = (text: string, button: HTMLElement) =>
      until(() => {
        expect(popup().checkVisibility()).toBe(true)
        expect(popup().textContent).toBe(text)
        const box = popup().getBoundingClientRect()
        const anchor = button.getBoundingClientRect()
        expect(box.left).toBeCloseTo(anchor.right + 4, 0)
        expect(Math.abs(box.top + box.height / 2 - (anchor.top + anchor.height / 2))).toBeLessThanOrEqual(1)
      })

    it("names a collapsed button on hover and on focus", async () => {
      mounted = await mount(App, collapsed)
      expect(popup().checkVisibility()).toBe(false)
      await userEvent.hover(menuButton(0))
      await shows("Home", menuButton(0))
      await userEvent.hover(menuButton(1))
      await shows("Inbox", menuButton(1))
      await leave()
      await isHidden()

      await userEvent.keyboard("{Shift}")
      menuButton(0).focus()
      await shows("Home", menuButton(0))
      await userEvent.keyboard("{Escape}")
      await isHidden()
      await userEvent.keyboard("{Tab}")
      await shows("Inbox", menuButton(1))
      await userEvent.keyboard("{Enter}")
      await isHidden()
      expect(menuButton(1).getAttribute("data-active")).toBe("true")
    })

    it("fades and scales in, and out before it is hidden", async () => {
      mounted = await mount(App, collapsed, { motion: true })
      const ran: Array<string> = []
      const onRun = (event: TransitionEvent) => {
        if (event.target === popup()) {
          ran.push(`${event.propertyName} ${popup().textContent} ${popup().checkVisibility()}`)
        }
      }
      const atRest = () => expect(popup().getAnimations()).toEqual([])
      document.addEventListener("transitionrun", onRun)
      try {
        await userEvent.hover(menuButton(0))
        await until(() => {
          expect(ran.toSorted()).toEqual(["opacity Home true", "scale Home true"])
          atRest()
        })
        expect(getComputedStyle(popup())).toMatchObject({ opacity: "1", scale: "none" })
        ran.length = 0
        await leave()
        await isHidden()
        expect(ran.toSorted()).toEqual(["opacity Home true", "scale Home true"])
      } finally {
        document.removeEventListener("transitionrun", onRun)
      }
    })

    it("names the button under the pointer when another gets a focus nobody sees", async () => {
      mounted = await mount(App, collapsed)
      await userEvent.hover(menuButton(1))
      const options: FocusOptions & { focusVisible: boolean } = { focusVisible: false }
      menuButton(0).focus(options)
      expect(menuButton(0).matches(":focus-visible")).toBe(false)
      await shows("Inbox", menuButton(1))
    })

    it("names a link that another component's closure draws", async () => {
      mounted = await mount(App, collapsed)
      await userEvent.hover(byId("team"))
      await shows("Team", byId("team"))
    })

    it("tells buttons with the same text apart by their id, and leaves one that opens a menu to it", async () => {
      mounted = await mount(Teams)
      for (const team of ["design", "sales"]) {
        await userEvent.hover(byId(team))
        await shows("Settings", byId(team))
      }
      await userEvent.hover(menuButton(2))
      await shows("Projects", menuButton(2))
      await userEvent.click(menuButton(2))
      await until(() => expect(slot("menu-popup")?.checkVisibility()).toBe(true))
      await isHidden()
    })

    const ofProject = (project: string) => document.querySelector<HTMLElement>(`[data-project=${project}] > *`)!
    const ids = () => Array.from(document.querySelectorAll("[data-sidebar=menu-button]"), ({ id }) => id)

    it("shows beside the button it is for, among buttons with the same text", async () => {
      mounted = await mount(Projects)
      expect(new Set(ids()).size).toBe(5)
      for (const project of ["nested", "b", "c"]) {
        await userEvent.hover(ofProject(project))
        await shows("Settings", ofProject(project))
      }
    })

    it("stays with its button when another with the same text is drawn before it", async () => {
      mounted = await mount(Projects)
      await userEvent.keyboard("{Shift}")
      ofProject("b").focus()
      await shows("Settings", ofProject("b"))
      byId("add").click()
      await until(() => expect(ofProject("a")).not.toBeNull())
      expect(document.activeElement).toBe(ofProject("b"))
      await shows("Settings", ofProject("b"))
      expect(new Set(ids()).size).toBe(6)
    })

    it("follows a text that changes while it shows", async () => {
      mounted = await mount(Projects)
      await userEvent.keyboard("{Shift}")
      ofProject("link").focus()
      await shows("Inbox, 1 new", ofProject("link"))
      byId("mail").click()
      await shows("Inbox, 2 new", ofProject("link"))

      ofProject("inbox").focus()
      const isBelow = (text: string) =>
        until(() => {
          expect(popup().textContent).toBe(text)
          expect(popup().getBoundingClientRect().top).toBeCloseTo(
            ofProject("inbox").getBoundingClientRect().bottom + 4,
            0
          )
        })
      await isBelow("Inbox, 2 new")
      byId("mail").click()
      await isBelow("Inbox, 3 new")
      await userEvent.keyboard("{Escape}")
      await isHidden()
    })

    it("shows a text that changed before it opened", async () => {
      mounted = await mount(Projects)
      await userEvent.hover(ofProject("link"))
      byId("mail").click()
      await shows("Inbox, 2 new", ofProject("link"))
    })

    it("shows nothing beside an expanded sidebar, nor once it has collapsed again", async () => {
      mounted = await mount(App, collapsed)
      await userEvent.keyboard("{Shift}")
      menuButton(0).focus()
      await shows("Home", menuButton(0))
      await userEvent.keyboard("{Control>}b{/Control}")
      await becomes("expanded")
      await isHidden()
      await userEvent.keyboard("{Tab}")
      expect(document.activeElement).toBe(menuButton(1))
      await mounted.settle()
      expect(popup().checkVisibility()).toBe(false)
      byId("expand").focus()
      await userEvent.keyboard("{Control>}b{/Control}")
      await becomes("collapsed")
      await mounted.settle()
      expect(popup().checkVisibility()).toBe(false)
    })

    it("shows nothing in the sheet of a narrow screen, which closes at the first Escape", async () => {
      await page.viewport(400, 800)
      mounted = await mount(App, collapsed)
      await userEvent.keyboard("{Control>}b{/Control}")
      await until(() => expect(document.querySelector("[data-mobile]")?.contains(document.activeElement)).toBe(true))
      await userEvent.keyboard("{Tab}{Shift>}{Tab}{/Shift}")
      menuButton(1).focus()
      await mounted.settle()
      expect(slot("tooltip-popup")).toBeNull()
      await userEvent.keyboard("{Escape}")
      await until(() => expect(document.querySelector("[data-mobile]")).toBeNull())
    })

    it("shows nothing beside a sidebar that never collapses, on a narrow screen", async () => {
      await page.viewport(400, 800)
      mounted = await mount(App, props({ collapsible: "none", defaultOpen: false }))
      await userEvent.keyboard("{Shift}")
      menuButton(0).focus()
      await mounted.settle()
      expect(popup().checkVisibility()).toBe(false)
      // Wide enough, the same button has one.
      menuButton(0).blur()
      await page.viewport(1280, 800)
      await until(() => expect(byId("read").textContent).toBe("collapsed false"))
      menuButton(0).focus()
      await shows("Home", menuButton(0))
    })
  })

  it("has buttons that don't submit a form around them", async () => {
    const Form = Html.component({ name: "Form", model: Schema.Null, message: Schema.Never }).make({
      init: () => null,
      update: ($) => $.model,
      view: (h) =>
        SidebarProvider(h, {
          children: (sidebar) => [
            h.form.children(
              Sidebar(h, sidebar, { collapsible: "none" })?.children(
                SidebarGroupAction(h).children("Add"),
                SidebarMenuItem(h).children(
                  SidebarMenuButton(h, sidebar).children("Home"),
                  SidebarMenuAction(h).children("More")
                ),
                SidebarRail(h, sidebar)
              )
            )
          ]
        })
    })
    mounted = await mount(Form)
    const submitted = vi.fn((event: Event) => event.preventDefault())
    document.querySelector("form")!.addEventListener("submit", submitted)
    const buttons = document.querySelectorAll<HTMLElement>("form button")
    expect(buttons).toHaveLength(4)
    for (const button of buttons) button.click()
    expect(submitted).not.toHaveBeenCalled()
  })

  it("keeps a skeleton's random width between 50% and 90% through renders", async () => {
    mounted = await mount(App, props())
    const width = () =>
      document.querySelector<HTMLElement>("[data-sidebar=menu-skeleton-text]")!.style.getPropertyValue(
        "--skeleton-width"
      )
    const before = width()
    expect(Number.parseInt(before)).toBeGreaterThanOrEqual(50)
    expect(Number.parseInt(before)).toBeLessThan(90)
    await userEvent.click(menuButton(1))
    await until(() => expect(menuButton(1).getAttribute("data-active")).toBe("true"))
    expect(width()).toBe(before)
  })

  describe("on a narrow screen", () => {
    const sheet = () => document.querySelector<HTMLElement>("[data-mobile=true]")
    const closed = () => until(() => expect(sheet()).toBeNull())
    const openSheet = async () => {
      await userEvent.click(slot("sidebar-trigger")!)
      await until(() => expect(sheet()?.contains(document.activeElement)).toBe(true))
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
        await until(() => expect(sheet()!.getBoundingClientRect()).toMatchObject({ left: 0, width: 288, height: 800 }))
        expect(byId("read").textContent).toBe("expanded true")
        await close()
        await closed()
        await until(() => expect(document.activeElement).toBe(slot("sidebar-trigger")))
      }
      // The sheet isn't the sidebar's own open state.
      expect(byId("changes").textContent).toBe(" 5")
      expect(cookie()).toBeUndefined()

      await userEvent.keyboard("{Control>}b{/Control}")
      await until(() => expect(sheet()).not.toBeNull())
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
      await until(() => expect(slot("sidebar-container")!.checkVisibility()).toBe(true))
      await closed()
      // The page takes presses again.
      await userEvent.click(slot("sidebar-trigger")!)
      await becomes("collapsed")
      await page.viewport(799, 800)
      await until(() => expect(sheet()).not.toBeNull())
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
          await until(() => expect(entered).toEqual([{ starting: true, opacity: "0", translate: offset }]))
          await until(() => expect(getComputedStyle(sheet()!)).toMatchObject({ opacity: "1", translate: "none" }))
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
    await until(() => expect(boxes()).toEqual([[-256, 0], [1280, 1536]]))
  })

  it("doesn't toggle from a disabled trigger that keeps the focus", async () => {
    const Triggers = Html.component({ name: "Triggers", model: Schema.Null, message: Schema.Never }).make({
      init: () => null,
      update: ($) => $.model,
      view: (h) =>
        SidebarProvider(h, {
          children: (sidebar) => [
            SidebarTrigger(h, sidebar, { props: { disabled: true, focusableWhenDisabled: true } }),
            SidebarTrigger(h, sidebar),
            h.output.children(sidebar.state)
          ]
        })
    })
    mounted = await mount(Triggers)
    const [disabled, enabled] = document.querySelectorAll<HTMLElement>("[data-slot=sidebar-trigger]")
    const state = () => document.querySelector("output")!.textContent
    disabled!.focus()
    expect(document.activeElement).toBe(disabled)
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(state()).toBe("expanded")
    await userEvent.click(enabled!)
    await expect.poll(state).toBe("collapsed")
  })
})
