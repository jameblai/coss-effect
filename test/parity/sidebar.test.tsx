import { Badge as CossBadge } from "@coss/ui/components/badge"
import {
  Collapsible as CossCollapsible,
  CollapsibleContent as CossCollapsibleContent,
  CollapsibleTrigger as CossCollapsibleTrigger
} from "@coss/ui/components/collapsible"
import { Kbd as CossKbd } from "@coss/ui/components/kbd"
import { Menu as CossMenu, MenuTrigger as CossMenuTrigger } from "@coss/ui/components/menu"
import {
  Sidebar as CossSidebar,
  SidebarContent as CossSidebarContent,
  SidebarFooter as CossSidebarFooter,
  SidebarGroup as CossSidebarGroup,
  SidebarGroupAction as CossSidebarGroupAction,
  SidebarGroupContent as CossSidebarGroupContent,
  SidebarGroupLabel as CossSidebarGroupLabel,
  SidebarHeader as CossSidebarHeader,
  SidebarInput as CossSidebarInput,
  SidebarInset as CossSidebarInset,
  SidebarMenu as CossSidebarMenu,
  SidebarMenuAction as CossSidebarMenuAction,
  SidebarMenuBadge as CossSidebarMenuBadge,
  SidebarMenuButton as CossSidebarMenuButton,
  SidebarMenuItem as CossSidebarMenuItem,
  SidebarMenuSkeleton as CossSidebarMenuSkeleton,
  SidebarMenuSub as CossSidebarMenuSub,
  SidebarMenuSubButton as CossSidebarMenuSubButton,
  SidebarMenuSubItem as CossSidebarMenuSubItem,
  SidebarProvider as CossSidebarProvider,
  SidebarRail as CossSidebarRail,
  SidebarSeparator as CossSidebarSeparator,
  SidebarTrigger as CossSidebarTrigger
} from "@coss/ui/components/sidebar"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Collapsible, Menu } from "effect/ui/kit"
import { ChevronRightIcon as CossChevronRightIcon, PlusIcon as CossPlusIcon, SearchIcon as CossSearchIcon } from "lucide-react"
import type { ComponentProps, CSSProperties, ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { ChevronRightIcon, PlusIcon, SearchIcon } from "#lib/icons"
import { Badge } from "#ui/badge"
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"
import { Kbd } from "#ui/kbd"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  type SidebarOptions,
  type SidebarParts,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  type SidebarTooltip,
  SidebarTrigger
} from "#ui/sidebar"
import { parity } from "../support/parity.tsx"

const long = "A project whose name is much too long to fit in the sidebar"

type CossSidebarProps = Omit<SidebarOptions, "class">

// The app shell of the docs: a header with a search, a scrolling menu, a footer, a rail and the page.
const shell = (options: CossSidebarProps, defaultOpen = true, rows = 1) => ({
  reference: (
    <CossSidebarProvider defaultOpen={defaultOpen}>
      <CossSidebar {...(options as ComponentProps<typeof CossSidebar>)}>
        <CossSidebarHeader>
          <CossSidebarInput placeholder="Search" />
        </CossSidebarHeader>
        <CossSidebarSeparator />
        <CossSidebarContent>
          {Array.from({ length: rows }, (_, row) => (
            <CossSidebarGroup key={row}>
              <CossSidebarGroupLabel>Main</CossSidebarGroupLabel>
              <CossSidebarGroupAction aria-label="Add">
                <CossPlusIcon />
              </CossSidebarGroupAction>
              <CossSidebarGroupContent>
                <CossSidebarMenu>
                  <CossSidebarMenuItem>
                    <CossSidebarMenuButton isActive render={<a href="/dashboard" />} tooltip="Dashboard">
                      <CossSearchIcon />
                      <span>Dashboard</span>
                    </CossSidebarMenuButton>
                    <CossSidebarMenuBadge>12</CossSidebarMenuBadge>
                  </CossSidebarMenuItem>
                  <CossSidebarMenuItem>
                    <CossSidebarMenuButton>
                      <CossSearchIcon />
                      <span>{long}</span>
                    </CossSidebarMenuButton>
                    <CossSidebarMenuAction aria-label="More">
                      <CossPlusIcon />
                    </CossSidebarMenuAction>
                    <CossSidebarMenuSub>
                      <CossSidebarMenuSubItem>
                        <CossSidebarMenuSubButton href="/a" isActive>
                          <span>Active</span>
                        </CossSidebarMenuSubButton>
                      </CossSidebarMenuSubItem>
                      <CossSidebarMenuSubItem>
                        <CossSidebarMenuSubButton href="/b" size="sm">
                          <span>{long}</span>
                        </CossSidebarMenuSubButton>
                      </CossSidebarMenuSubItem>
                    </CossSidebarMenuSub>
                  </CossSidebarMenuItem>
                </CossSidebarMenu>
              </CossSidebarGroupContent>
            </CossSidebarGroup>
          ))}
        </CossSidebarContent>
        <CossSidebarFooter>
          <CossSidebarMenu>
            <CossSidebarMenuItem>
              <CossSidebarMenuButton size="lg">Settings</CossSidebarMenuButton>
            </CossSidebarMenuItem>
          </CossSidebarMenu>
        </CossSidebarFooter>
        <CossSidebarRail />
      </CossSidebar>
      <CossSidebarInset>
        <CossSidebarTrigger />
        <p>Page</p>
      </CossSidebarInset>
    </CossSidebarProvider>
  ),
  effect: (h: Html.H<never>) =>
    SidebarProvider(h, {
      defaultOpen,
      children: (sidebar) => [
        Sidebar(h, sidebar, options)?.children(
          SidebarHeader(h).children(SidebarInput(h).attr("placeholder", "Search")),
          SidebarSeparator(h),
          SidebarContent(h, {
            children: Array.from({ length: rows }, (_, row) =>
              SidebarGroup(h).children(
                SidebarGroupLabel(h).children("Main"),
                SidebarGroupAction(h).attr("aria-label", "Add").children(PlusIcon(h)),
                SidebarGroupContent(h).children(
                  SidebarMenu(h).children(
                    SidebarMenuItem(h).children(
                      SidebarMenuButton(h, sidebar, {
                        element: h.a.attrs({ href: "/dashboard", id: `dashboard-${row}` }),
                        isActive: true,
                        tooltip: "Dashboard"
                      }).children(SearchIcon(h), h.span.children("Dashboard")),
                      SidebarMenuBadge(h).children("12")
                    ),
                    SidebarMenuItem(h).children(
                      SidebarMenuButton(h, sidebar).children(SearchIcon(h), h.span.children(long)),
                      SidebarMenuAction(h).attr("aria-label", "More").children(PlusIcon(h)),
                      SidebarMenuSub(h).children(
                        SidebarMenuSubItem(h).children(
                          SidebarMenuSubButton(h, { isActive: true }).attr("href", "/a").children(h.span.children("Active"))
                        ),
                        SidebarMenuSubItem(h).children(
                          SidebarMenuSubButton(h, { size: "sm" }).attr("href", "/b").children(h.span.children(long))
                        )
                      )
                    )
                  )
                )
              ))
          }),
          SidebarFooter(h).children(
            SidebarMenu(h).children(
              SidebarMenuItem(h).children(SidebarMenuButton(h, sidebar, { size: "lg" }).children("Settings"))
            )
          ),
          SidebarRail(h, sidebar)
        ),
        SidebarInset(h).children(SidebarTrigger(h, sidebar), h.p.children("Page"))
      ]
    })
})

/** A sidebar around `reference` and `effect`, collapsed to its icons or expanded. */
const inSidebar = (
  reference: ReactNode,
  effect: (h: Html.H<never>, sidebar: SidebarParts) => View.Content<never>,
  defaultOpen = true,
  className = ""
) => ({
  reference: (
    <CossSidebarProvider className={className} defaultOpen={defaultOpen}>
      <CossSidebar collapsible="icon">{reference}</CossSidebar>
    </CossSidebarProvider>
  ),
  effect: (h: Html.H<never>) =>
    SidebarProvider(h, {
      class: className,
      defaultOpen,
      children: (sidebar) => [Sidebar(h, sidebar, { collapsible: "icon" })?.children(effect(h, sidebar))]
    })
})

const slot = (body: HTMLElement, name: string) => body.querySelector<HTMLElement>(`[data-slot=${name}]`)!

// React renders once `interact` returns, so only the kit's side can wait there for what an action leads to.
const rendersLater = (body: HTMLElement) =>
  Object.keys(body.querySelector("#root")!).some((key) => key.startsWith("__reactContainer"))
const until = async (body: HTMLElement, check: () => void) => {
  if (!rendersLater(body)) await vi.waitFor(check, { timeout: 8000 })
}

// Keyboard focus opens a tooltip at once.
const focus = (name: string) => async (body: HTMLElement) => {
  await userEvent.keyboard("{Shift}")
  slot(body, name).focus()
}
const showTooltip = async (body: HTMLElement) => {
  await focus("sidebar-menu-button")(body)
  await until(body, () => {
    expect(slot(body, "tooltip-popup")).not.toBeNull()
    expect(slot(body, "tooltip-positioner").style.left).toMatch(/px$/)
  })
}

describe("sidebar", () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  for (const side of ["left", "right"] as const) {
    for (const variant of ["sidebar", "floating", "inset"] as const) {
      for (const collapsible of ["offcanvas", "icon", "none"] as const) {
        for (const open of [true, false]) {
          it(`${side}, ${variant}, ${collapsible}, ${open ? "expanded" : "collapsed"}`, async () => {
            const result = await parity(shell({ side, variant, collapsible }, open))
            expect(result.design).toEqual([])
            expect(result.rendered).toEqual([])
            // The kit's `<input>` has no generated id, and its scroll area hides the scrollbars inline.
            if (collapsible === "none") expect(result.deviations).toMatchInlineSnapshot(`
              [
                "sidebar-wrapper > sidebar > sidebar-header > input-control > sidebar-input: id "(generated)" is (absent)",
                "sidebar-wrapper > sidebar > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
              ]
            `)
            else expect(result.deviations).toMatchInlineSnapshot(`
              [
                "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > sidebar-header > input-control > sidebar-input: id "(generated)" is (absent)",
                "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
              ]
            `)
          })
        }
      }
    }
  }

  it("the options left out, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity(shell({}))
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > sidebar-header > input-control > sidebar-input: id "(generated)" is (absent)",
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("a menu taller than the screen", async () => {
    const result = await parity(shell({}, true, 8))
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > sidebar-header > input-control > sidebar-input: id "(generated)" is (absent)",
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("collapsed by a press on the trigger", async () => {
    const result = await parity({
      ...shell({ collapsible: "icon" }),
      interact: async (body) => {
        await userEvent.click(slot(body, "sidebar-trigger"))
        await until(body, () => expect(slot(body, "sidebar").dataset["state"]).toBe("collapsed"))
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > sidebar-header > input-control > sidebar-input: id "(generated)" is (absent)",
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("the rail hovered", async () => {
    const result = await parity({
      ...shell({}),
      interact: (body) => userEvent.hover(slot(body, "sidebar-rail"))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > sidebar-header > input-control > sidebar-input: id "(generated)" is (absent)",
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  describe("on a narrow screen", () => {
    it("closed", async () => {
      await page.viewport(400, 800)
      const result = await parity(shell({}))
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
    })

    it("a sidebar that never collapses stays in the page", async () => {
      await page.viewport(400, 800)
      const result = await parity(shell({ collapsible: "none" }))
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "sidebar-wrapper > sidebar > sidebar-header > input-control > sidebar-input: id "(generated)" is (absent)",
          "sidebar-wrapper > sidebar > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    // The sheet replaces the sidebar up to 799px, past the `md` breakpoint.
    for (const [side, width] of [["left", 400], ["right", 400], ["left", 790]] as const) {
      it(`the sheet, ${side}, ${width}px`, async () => {
        await page.viewport(width, 800)
        const result = await parity({
          ...shell({ side }),
          interact: async (body) => {
            await userEvent.click(slot(body, "sidebar-trigger"))
            await until(body, () => expect(slot(body, "sheet-viewport")?.contains(document.activeElement)).toBe(true))
          },
          // Base UI moves the sheet to a portal at the end of <body>. The kit shows it in the top layer, in place.
          scope: ["[data-slot=sheet-backdrop]", "[data-slot=sheet-viewport]", "[data-slot=sidebar-inset]"]
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
            "div[2] > sheet-viewport > sidebar: aria-modal (absent) is "true"",
            "div[2] > sheet-viewport > sidebar > div > sidebar-header > input-control > sidebar-input: id "(generated)" is (absent)",
            "div[2] > sheet-viewport > sidebar > div > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
            "sidebar-wrapper > sidebar-inset: aria-hidden (absent) is "true"",
          ]
        `)
      })
    }
  })

  describe("menu", () => {
    for (const variant of ["default", "outline"] as const) {
      for (const size of ["sm", "default", "lg"] as const) {
        for (const open of [true, false]) {
          it(`button, ${variant}, ${size}, ${open ? "expanded" : "collapsed"}, with a badge, an action and states`, async () => {
            const states = [{}, { isActive: true }, { disabled: true }, { "aria-disabled": true }]
            const result = await parity(inSidebar(
              <CossSidebarMenu>
                {states.map((state, index) => (
                  <CossSidebarMenuItem key={index}>
                    <CossSidebarMenuButton size={size} variant={variant} {...state}>
                      <CossSearchIcon />
                      <span>Search</span>
                    </CossSidebarMenuButton>
                    <CossSidebarMenuBadge>3</CossSidebarMenuBadge>
                    <CossSidebarMenuAction showOnHover={index % 2 === 0}>
                      <CossPlusIcon />
                    </CossSidebarMenuAction>
                  </CossSidebarMenuItem>
                ))}
              </CossSidebarMenu>,
              (h, sidebar) =>
                SidebarMenu(h).children(
                  states.map((state, index) =>
                    SidebarMenuItem(h).children(
                      SidebarMenuButton(h, sidebar, { size, variant, isActive: state.isActive })
                        .disabled(state.disabled === true)
                        .attr("aria-disabled", state["aria-disabled"] === true ? "true" : undefined)
                        .children(SearchIcon(h), h.span.children("Search")),
                      SidebarMenuBadge(h).children("3"),
                      SidebarMenuAction(h, { showOnHover: index % 2 === 0 }).children(PlusIcon(h))
                    )
                  )
                ),
              open
            ))
            expect(result.design).toEqual([])
            expect(result.rendered).toEqual([])
            expect(result.deviations).toMatchInlineSnapshot(`[]`)
          })
        }
      }
    }

    it("a row hovered, with its action shown", async () => {
      const result = await parity({
        ...inSidebar(
          <CossSidebarMenu>
            <CossSidebarMenuItem>
              <CossSidebarMenuButton>Search</CossSidebarMenuButton>
              <CossSidebarMenuAction showOnHover>
                <CossPlusIcon />
              </CossSidebarMenuAction>
            </CossSidebarMenuItem>
          </CossSidebarMenu>,
          (h, sidebar) =>
            SidebarMenu(h).children(
              SidebarMenuItem(h).children(
                SidebarMenuButton(h, sidebar).children("Search"),
                SidebarMenuAction(h, { showOnHover: true }).children(PlusIcon(h))
              )
            )
        ),
        interact: (body) => userEvent.hover(slot(body, "sidebar-menu-button"))
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
    })

    for (const part of ["sidebar-menu-button", "sidebar-menu-action", "sidebar-group-action", "sidebar-menu-sub-button"]) {
      it(`${part} focused`, async () => {
        const result = await parity({
          ...shell({}),
          interact: focus(part),
          // The menu button's tooltip opens too: "menu button tooltip" compares it.
          scope: "[data-slot=sidebar-inner]"
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > sidebar-header > input-control > sidebar-input: id "(generated)" is (absent)",
            "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ]
        `)
      })
    }

    it("skeletons of a random width", async () => {
      vi.spyOn(Math, "random").mockReturnValue(0.52)
      const result = await parity(inSidebar(
        <CossSidebarMenu>
          <CossSidebarMenuItem>
            <CossSidebarMenuSkeleton />
          </CossSidebarMenuItem>
          <CossSidebarMenuItem>
            <CossSidebarMenuSkeleton className="px-4" showIcon />
          </CossSidebarMenuItem>
        </CossSidebarMenu>,
        (h) =>
          SidebarMenu(h).children(
            SidebarMenuItem(h).children(SidebarMenuSkeleton(h)),
            SidebarMenuItem(h).children(SidebarMenuSkeleton(h, { class: "px-4", showIcon: true }))
          )
      ))
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
    })

    it("rows that open a menu and a collapsible sub-menu", async () => {
      const result = await parity(inSidebar(
        <CossSidebarMenu>
          <CossSidebarMenuItem>
            <CossMenu>
              <CossSidebarMenuButton render={<CossMenuTrigger />}>
                <CossSearchIcon />
              </CossSidebarMenuButton>
            </CossMenu>
          </CossSidebarMenuItem>
          <CossSidebarMenuItem>
            <CossCollapsible open>
              <CossCollapsibleTrigger className="justify-between" render={<CossSidebarMenuButton />}>
                <span>Teams</span>
                <CossChevronRightIcon className="in-data-open:rotate-90 opacity-80 transition-transform" />
              </CossCollapsibleTrigger>
              <CossCollapsibleContent>
                <CossSidebarMenuSub className="mx-0 gap-0.5 border-none px-0">
                  <CossSidebarMenuSubItem>
                    <CossSidebarMenuSubButton className="ps-8" render={<a className="own" href="/team" />}>
                      <span>Team</span>
                    </CossSidebarMenuSubButton>
                  </CossSidebarMenuSubItem>
                </CossSidebarMenuSub>
              </CossCollapsibleContent>
            </CossCollapsible>
          </CossSidebarMenuItem>
        </CossSidebarMenu>,
        (h, sidebar) =>
          SidebarMenu(h).children(
            SidebarMenuItem(h).children(
              Menu(h, {
                props: { open: false, items: [] },
                onEmit: () => undefined,
                view: (menu) =>
                  SidebarMenuButton(h, sidebar, { element: menu.trigger({ element: h.button }) }).children(SearchIcon(h))
              })
            ),
            SidebarMenuItem(h).children(
              Collapsible(h, {
                props: { open: true },
                onEmit: () => undefined,
                view: (collapsible) =>
                  CollapsibleRoot(h, collapsible).children(
                    SidebarMenuButton(h, sidebar, {
                      class: "justify-between",
                      element: CollapsibleTrigger(h, collapsible)
                    }).children(
                      h.span.children("Teams"),
                      ChevronRightIcon(h, { class: "in-data-open:rotate-90 opacity-80 transition-transform" })
                    ),
                    CollapsibleContent(h, collapsible)?.children(
                      SidebarMenuSub(h, { class: "mx-0 gap-0.5 border-none px-0" }).children(
                        SidebarMenuSubItem(h).children(
                          SidebarMenuSubButton(h, { class: "ps-8", element: h.a.class("own").attr("href", "/team") })
                            .children(h.span.children("Team"))
                        )
                      )
                    )
                  )
              })
            )
          )
      ))
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
    })
  })

  describe("menu button tooltip", () => {
    const tooltipCase = (
      tooltip: string | SidebarTooltip | ((h: Html.H<never>) => SidebarTooltip),
      open: boolean,
      cossTooltip?: ComponentProps<typeof CossSidebarMenuButton>["tooltip"]
    ) => {
      const { class: className, ...rest } = typeof tooltip === "object" ? tooltip : { class: undefined }
      return parity({
        ...inSidebar(
          <CossSidebarMenu>
            <CossSidebarMenuItem>
              <CossSidebarMenuButton
                tooltip={cossTooltip ??
                  (typeof tooltip === "string"
                    ? tooltip
                    : { ...rest, ...(className === undefined ? {} : { className }) } as never)}
              >
                <CossSearchIcon />
                <span>Search</span>
              </CossSidebarMenuButton>
            </CossSidebarMenuItem>
          </CossSidebarMenu>,
          (h, sidebar) =>
            SidebarMenu(h).children(
              SidebarMenuItem(h).children(
                SidebarMenuButton(h, sidebar, { tooltip: typeof tooltip === "function" ? tooltip(h) : tooltip })
                  .children(SearchIcon(h), h.span.children("Search"))
              )
            ),
          open
        ),
        interact: showTooltip,
        // Base UI moves the tooltip to a portal at the end of <body>. The kit shows it in the top layer, in place.
        scope: ["[data-slot=sidebar-gap]", "[data-slot=sidebar-inner]", "[data-slot=tooltip-positioner]"]
      })
    }

    it("shown beside a collapsed sidebar", async () => {
      const result = await tooltipCase("Search", false)
      expect(result.design).toEqual([])
      // The kit's positioner is a popover in the top layer, placed with `inset`, and its `sideOffset` is padding
      // inside it.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
          "div[2] > tooltip-positioner: inset-inline-start, left "36px" is "32px"",
          "div[2] > tooltip-positioner: overlay "none" is "auto"",
          "div[2] > tooltip-positioner: padding-inline-start, padding-left "0px" is "4px"",
          "div[2] > tooltip-positioner: perspective-origin "28.6406px 13px" is "30.6406px 13px"",
          "div[2] > tooltip-positioner: transform-origin "28.6484px 13px" is "30.6484px 13px"",
          "div[2] > tooltip-positioner: box 36,5 57.3×26 is 32,5 61.3×26",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner: popover (absent) is "manual"",
          "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
          "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
          "div[2] > tooltip-positioner: style inset (absent) is "5px auto auto 32px"",
          "div[2] > tooltip-positioner: style left "36px" is (absent)",
          "div[2] > tooltip-positioner: style margin (absent) is "0px"",
          "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
          "div[2] > tooltip-positioner: style padding-left (absent) is "4px"",
          "div[2] > tooltip-positioner: style top "5px" is (absent)",
        ]
      `)
    })

    it("hidden beside an expanded one", async () => {
      const result = await tooltipCase("Search", true)
      expect(result.design).toEqual([])
      // The kit's positioner is a popover in the top layer, placed with `inset`, and its `sideOffset` is padding
      // inside it.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
          "div[2] > tooltip-positioner: inset-inline-start, left "259px" is "255px"",
          "div[2] > tooltip-positioner: overlay "none" is "auto"",
          "div[2] > tooltip-positioner: padding-inline-start, padding-left "0px" is "4px"",
          "div[2] > tooltip-positioner: perspective-origin, transform-origin "0px 0px" is "2px 0px"",
          "div[2] > tooltip-positioner: --positioner-width, --positioner-height "0px" is "auto"",
          "div[2] > tooltip-positioner: box 259,16 0×0 is 255,16 4×0",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner: popover (absent) is "manual"",
          "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > tooltip-positioner: style --positioner-height "0px" is "auto"",
          "div[2] > tooltip-positioner: style --positioner-width "0px" is "auto"",
          "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
          "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
          "div[2] > tooltip-positioner: style inset (absent) is "16px auto auto 255px"",
          "div[2] > tooltip-positioner: style left "259px" is (absent)",
          "div[2] > tooltip-positioner: style margin (absent) is "0px"",
          "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
          "div[2] > tooltip-positioner: style padding-left (absent) is "4px"",
          "div[2] > tooltip-positioner: style top "16px" is (absent)",
        ]
      `)
    })

    it("placed and styled by the caller, shown beside an expanded sidebar", async () => {
      const result = await tooltipCase({
        children: "Find anything",
        class: "font-medium",
        side: "bottom",
        align: "start",
        sideOffset: 10,
        hidden: false
      }, true)
      expect(result.design).toEqual([])
      // The kit's positioner is a popover in the top layer, placed with `inset`, and its `sideOffset` is padding
      // inside it.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
          "div[2] > tooltip-positioner: inset-block-start, top "42px" is "32px"",
          "div[2] > tooltip-positioner: inset-inline-end, right "1025.02px" is "1024.91px"",
          "div[2] > tooltip-positioner: inset-inline-start, left "158.906px" is "159px"",
          "div[2] > tooltip-positioner: overlay "none" is "auto"",
          "div[2] > tooltip-positioner: padding-block-start, padding-top "0px" is "10px"",
          "div[2] > tooltip-positioner: perspective-origin, transform-origin "48.0469px 13px" is "48.0469px 18px"",
          "div[2] > tooltip-positioner: box 158.89,42 96.09×26 is 159,32 96.09×36",
          "div[2] > tooltip-positioner > tooltip-popup: box 158.89,42 96.09×26 is 159,42 96.09×26",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: box 159.89,43 94.09×24 is 160,43 94.09×24",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div: box 167.89,47 78.09×16 is 168,47 78.09×16",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner: popover (absent) is "manual"",
          "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
          "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
          "div[2] > tooltip-positioner: style inset (absent) is "32px auto auto 159px"",
          "div[2] > tooltip-positioner: style left "158.906px" is (absent)",
          "div[2] > tooltip-positioner: style margin (absent) is "0px"",
          "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
          "div[2] > tooltip-positioner: style padding-top (absent) is "10px"",
          "div[2] > tooltip-positioner: style top "42px" is (absent)",
        ]
      `)
    })

    it("in styled text, whose styles stop at the popup", async () => {
      const result = await parity({
        ...inSidebar(
          <CossSidebarMenuButton tooltip="Search the docs">
            <CossSearchIcon />
          </CossSidebarMenuButton>,
          (h, sidebar) => SidebarMenuButton(h, sidebar, { tooltip: "Search the docs" }).children(SearchIcon(h)),
          false,
          "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"
        ),
        interact: showTooltip,
        scope: "[data-slot=tooltip-popup]"
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    })

    it("with a shortcut in it, and attributes of its own", async () => {
      const result = await tooltipCase(
        (h) => ({
          children: [h.span.class("me-2").children("Search"), Kbd(h).children("K")],
          element: h.div.attrs({ "aria-label": "Search", "data-testid": "search-tooltip" })
        }),
        false,
        {
          "aria-label": "Search",
          children: (
            <>
              <span className="me-2">Search</span>
              <CossKbd>K</CossKbd>
            </>
          ),
          "data-testid": "search-tooltip"
        } as never
      )
      expect(result.design).toEqual([])
      for (const html of [result.referenceHtml, result.effectHtml]) {
        expect(html).toContain('data-testid="search-tooltip"')
        expect(html).toContain('data-slot="kbd"')
      }
      // As the text alone, above.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner: box-sizing "border-box" is "content-box"",
          "div[2] > tooltip-positioner: inset-inline-start, left "36px" is "32px"",
          "div[2] > tooltip-positioner: overlay "none" is "auto"",
          "div[2] > tooltip-positioner: padding-inline-start, padding-left "0px" is "4px"",
          "div[2] > tooltip-positioner: perspective-origin "42.6406px 15px" is "44.6406px 15px"",
          "div[2] > tooltip-positioner: transform-origin "42.6484px 15px" is "44.6484px 15px"",
          "div[2] > tooltip-positioner: box 36,5 85.3×30 is 32,5 89.3×30",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner: popover (absent) is "manual"",
          "div[2] > tooltip-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > tooltip-positioner: style background-color (absent) is "transparent"",
          "div[2] > tooltip-positioner: style box-sizing (absent) is "content-box"",
          "div[2] > tooltip-positioner: style inset (absent) is "5px auto auto 32px"",
          "div[2] > tooltip-positioner: style left "36px" is (absent)",
          "div[2] > tooltip-positioner: style margin (absent) is "0px"",
          "div[2] > tooltip-positioner: style overflow (absent) is "visible"",
          "div[2] > tooltip-positioner: style padding-left (absent) is "4px"",
          "div[2] > tooltip-positioner: style top "5px" is (absent)",
        ]
      `)
    })
  })

  it("every part with a class of its own, the frame's widths and other tags", async () => {
    const result = await parity({
      reference: (
        <CossSidebarProvider
          className="min-h-96 gap-2"
          id="frame"
          style={{ "--sidebar-width": "20rem" } as CSSProperties}
        >
          <CossSidebar className="top-4 bg-card" id="main">
            <CossSidebarHeader className="p-4" />
            <CossSidebarInput className="h-10" type="search" />
            <CossSidebarSeparator className="mx-4" />
            <CossSidebarSeparator orientation="vertical" />
            <CossSidebarContent className="gap-0" id="content">
              <CossSidebarGroup className="p-4">
                <CossSidebarGroupLabel className="px-0" render={<a className="own" href="/teams" />}>
                  <CossSearchIcon />
                  Teams
                </CossSidebarGroupLabel>
                <CossSidebarGroupAction className="right-4" render={<a className="own" href="/new" />}>
                  <CossPlusIcon />
                </CossSidebarGroupAction>
                <CossSidebarGroupContent className="text-base">
                  <CossSidebarMenu className="gap-0.5">
                    <CossSidebarMenuItem className="p-1">
                      <CossSidebarMenuButton className="ps-3.5" render={<a className="own" href="/docs" />}>
                        Docs
                        <CossBadge variant="info">New</CossBadge>
                      </CossSidebarMenuButton>
                      <CossSidebarMenuAction className="right-2" render={<a className="own" href="/more" />}>
                        <CossPlusIcon />
                      </CossSidebarMenuAction>
                      <CossSidebarMenuBadge className="right-8">3</CossSidebarMenuBadge>
                      <CossSidebarMenuSub className="mx-0">
                        <CossSidebarMenuSubItem className="p-1">
                          <CossSidebarMenuSubButton className="ps-8" render={<button className="own" type="button" />}>
                            <CossSearchIcon />
                            <span>Sub</span>
                          </CossSidebarMenuSubButton>
                        </CossSidebarMenuSubItem>
                      </CossSidebarMenuSub>
                    </CossSidebarMenuItem>
                  </CossSidebarMenu>
                </CossSidebarGroupContent>
              </CossSidebarGroup>
            </CossSidebarContent>
            <CossSidebarFooter className="p-4" />
            <CossSidebarRail className="z-30" />
          </CossSidebar>
          <CossSidebarInset className="p-4">
            <CossSidebarTrigger className="size-10" size="icon-lg" variant="outline" />
            <CossSidebarTrigger disabled />
          </CossSidebarInset>
        </CossSidebarProvider>
      ),
      effect: (h) =>
        SidebarProvider(h, {
          class: "min-h-96 gap-2",
          element: h.div.id("frame"),
          style: { "--sidebar-width": "20rem" },
          children: (sidebar) => [
            Sidebar(h, sidebar, { class: "top-4 bg-card" })?.id("main").children(
              SidebarHeader(h, { class: "p-4" }),
              SidebarInput(h, { class: "h-10" }).attr("type", "search"),
              SidebarSeparator(h, { class: "mx-4" }),
              SidebarSeparator(h, { props: { orientation: "vertical" } }),
              SidebarContent(h, {
                class: "gap-0",
                element: h.div.id("content"),
                children: [
                  SidebarGroup(h, { class: "p-4" }).children(
                    SidebarGroupLabel(h, { class: "px-0", element: h.a.class("own").attr("href", "/teams") })
                      .children(SearchIcon(h), "Teams"),
                    SidebarGroupAction(h, { class: "right-4", element: h.a.class("own").attr("href", "/new") })
                      .children(PlusIcon(h)),
                    SidebarGroupContent(h, { class: "text-base" }).children(
                      SidebarMenu(h, { class: "gap-0.5" }).children(
                        SidebarMenuItem(h, { class: "p-1" }).children(
                          SidebarMenuButton(h, sidebar, {
                            class: "ps-3.5",
                            element: h.a.class("own").attr("href", "/docs")
                          }).children("Docs", Badge(h, { variant: "info" }).children("New")),
                          SidebarMenuAction(h, { class: "right-2", element: h.a.class("own").attr("href", "/more") })
                            .children(PlusIcon(h)),
                          SidebarMenuBadge(h, { class: "right-8" }).children("3"),
                          SidebarMenuSub(h, { class: "mx-0" }).children(
                            SidebarMenuSubItem(h, { class: "p-1" }).children(
                              SidebarMenuSubButton(h, {
                                class: "ps-8",
                                element: h.button.class("own").attr("type", "button")
                              }).children(SearchIcon(h), h.span.children("Sub"))
                            )
                          )
                        )
                      )
                    )
                  )
                ]
              }),
              SidebarFooter(h, { class: "p-4" }),
              SidebarRail(h, sidebar, { class: "z-30" })
            ),
            SidebarInset(h, { class: "p-4" }).children(
              SidebarTrigger(h, sidebar, { class: "size-10", size: "icon-lg", variant: "outline" }),
              SidebarTrigger(h, sidebar, { disabled: true })
            )
          ]
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > input-control > sidebar-input: id "(generated)" is (absent)",
        "sidebar-wrapper > sidebar > sidebar-container > sidebar-inner > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })
})
