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
  type SidebarParts,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger
} from "#ui/sidebar"
import { tooltipDefaults, TooltipPopup } from "#ui/tooltip"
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
import { Collapsible, Menu, Tooltip } from "effect/ui/kit"
import {
  ChevronRightIcon as CossChevronRightIcon,
  PlusIcon as CossPlusIcon,
  SearchIcon as CossSearchIcon
} from "lucide-react"
import type { ComponentProps, CSSProperties, ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const long = "A project whose name is much too long to fit in the sidebar"

type CossSidebarProps = Omit<NonNullable<Parameters<typeof Sidebar>[2]>, "class">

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
                          SidebarMenuSubButton(h, { isActive: true }).attr("href", "/a").children(
                            h.span.children("Active")
                          )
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
  await until(body, () => expect(slot(body, "tooltip-popup").checkVisibility()).toBe(true))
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
            expect(result.pixels).toEqual([])
            expect(result.rendered).toEqual([])
          })
        }
      }
    }
  }

  it("the options left out, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity(shell({}))
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const variant of ["sidebar", "floating", "inset"] as const) {
    it(`${variant}, collapsed to its icons, in the dark theme`, async () => {
      document.documentElement.classList.add("dark")
      const result = await parity(shell({ variant, collapsible: "icon" }, false))
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("a menu taller than the screen", async () => {
    const result = await parity(shell({}, true, 8))
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("collapsed by a press on the trigger", async () => {
    const result = await parity({
      ...shell({ collapsible: "icon" }),
      interact: async (body) => {
        await userEvent.click(slot(body, "sidebar-trigger"))
        await until(body, () => expect(slot(body, "sidebar").dataset["state"]).toBe("collapsed"))
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the rail hovered", async () => {
    const result = await parity({
      ...shell({}),
      interact: (body) => userEvent.hover(slot(body, "sidebar-rail"))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  describe("on a narrow screen", () => {
    it("closed", async () => {
      await page.viewport(400, 800)
      const result = await parity(shell({}))
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })

    it("a sidebar that never collapses stays in the page", async () => {
      await page.viewport(400, 800)
      const result = await parity(shell({ collapsible: "none" }))
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })

    it("the sheet, in the dark theme", async () => {
      document.documentElement.classList.add("dark")
      await page.viewport(400, 800)
      const result = await parity({
        ...shell({}),
        interact: async (body) => {
          await userEvent.click(slot(body, "sidebar-trigger"))
          await until(body, () => expect(slot(body, "sheet-viewport")?.contains(document.activeElement)).toBe(true))
        }
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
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
          }
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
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
            expect(result.pixels).toEqual([])
            expect(result.rendered).toEqual([])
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
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })

    for (
      const part of ["sidebar-menu-button", "sidebar-menu-action", "sidebar-group-action", "sidebar-menu-sub-button"]
    ) {
      it(`${part} focused`, async () => {
        const result = await parity({
          ...shell({}),
          interact: focus(part),
          // The menu button has a tooltip, which neither side shows here: hidden, its styles aren't the same.
          ...(part === "sidebar-menu-button" ? { scope: "[data-slot=sidebar-inner]" } : {})
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }

    for (const part of ["sidebar-menu-action", "sidebar-group-action", "sidebar-menu-sub-button", "sidebar-trigger"]) {
      for (const theme of ["light", "dark"]) {
        it(`${part} hovered, ${theme}`, async () => {
          document.documentElement.classList.toggle("dark", theme === "dark")
          const result = await parity({
            ...shell({}),
            interact: async (body) => {
              await userEvent.hover(slot(body, "sidebar-footer"))
              await userEvent.hover(slot(body, part))
            }
          })
          expect(result.pixels).toEqual([])
          expect(result.rendered).toEqual([])
        })
      }
    }

    for (const variant of ["default", "outline"] as const) {
      it(`a button hovered, ${variant}, in the dark theme`, async () => {
        document.documentElement.classList.add("dark")
        const result = await parity({
          ...inSidebar(
            <CossSidebarMenu>
              <CossSidebarMenuItem>
                <CossSidebarMenuButton variant={variant}>Search</CossSidebarMenuButton>
                <CossSidebarMenuBadge>3</CossSidebarMenuBadge>
              </CossSidebarMenuItem>
            </CossSidebarMenu>,
            (h, sidebar) =>
              SidebarMenu(h).children(
                SidebarMenuItem(h).children(
                  SidebarMenuButton(h, sidebar, { variant }).children("Search"),
                  SidebarMenuBadge(h).children("3")
                )
              )
          ),
          interact: (body) => userEvent.hover(slot(body, "sidebar-menu-button"))
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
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
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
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
                  SidebarMenuButton(h, sidebar, { element: menu.trigger({ element: h.button }) }).children(
                    SearchIcon(h)
                  )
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
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  })

  describe("menu button tooltip", () => {
    const row = (className = "") =>
      inSidebar(
        <CossSidebarMenu>
          <CossSidebarMenuItem>
            <CossSidebarMenuButton tooltip="Search the docs">
              <CossSearchIcon />
              <span>Search</span>
            </CossSidebarMenuButton>
          </CossSidebarMenuItem>
        </CossSidebarMenu>,
        (h, sidebar) =>
          SidebarMenu(h).children(
            SidebarMenuItem(h).children(
              SidebarMenuButton(h, sidebar, { tooltip: "Search the docs" })
                .children(SearchIcon(h), h.span.children("Search"))
            )
          ),
        false,
        className
      )

    it("shown beside a collapsed sidebar", async () => {
      const result = await parity({ ...row(), interact: showTooltip })
      expect(result.pixels).toEqual([])
      // The kit's popup has no size variables, and doesn't resize between two triggers.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
          "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "104.719px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: transition-property "none" is "all"",
        ]
      `)
    })

    it("in the dark theme", async () => {
      document.documentElement.classList.add("dark")
      const result = await parity({ ...row(), interact: showTooltip })
      expect(result.pixels).toEqual([])
      // The kit's popup has no size variables, and doesn't resize between two triggers.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
          "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "104.719px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: transition-property "none" is "all"",
        ]
      `)
    })

    it("in styled text, whose styles stop at the popup", async () => {
      const result = await parity({
        ...row(
          "font-mono text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"
        ),
        interact: showTooltip
      })
      expect(result.pixels).toEqual([])
      // The kit's popup has no size variables, and doesn't resize between two triggers.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
          "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "104.719px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: transition-property "none" is "all"",
        ]
      `)
    })

    it("placed and styled by the caller", async () => {
      const result = await parity({
        ...inSidebar(
          <CossSidebarMenu>
            <CossSidebarMenuItem>
              <CossSidebarMenuButton
                tooltip={{
                  align: "start",
                  children: "Find anything",
                  className: "rounded-lg font-medium",
                  side: "bottom",
                  sideOffset: 10
                }}
              >
                <CossSearchIcon />
              </CossSidebarMenuButton>
            </CossSidebarMenuItem>
          </CossSidebarMenu>,
          (h, sidebar) =>
            SidebarMenu(h).children(
              SidebarMenuItem(h).children(
                SidebarMenuButton(h, sidebar, {
                  tooltip: {
                    align: "start",
                    children: "Find anything",
                    class: "rounded-lg font-medium",
                    side: "bottom",
                    sideOffset: 10
                  }
                }).children(SearchIcon(h))
              )
            ),
          false
        ),
        interact: showTooltip
      })
      expect(result.pixels).toEqual([])
      // The kit's popup has no size variables, and doesn't resize between two triggers. It grows from a whole pixel.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner > tooltip-popup: transform-origin "10.9766px -10px" is "11px -10px"",
          "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
          "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "26px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "90.0469px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --transform-origin "10.976550000000003px -10px" is "11px -10px"",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: transition-property "none" is "all"",
        ]
      `)
    })

    it("the caller's own, with a shortcut in it, below a button of an expanded sidebar", async () => {
      const result = await parity({
        ...inSidebar(
          <CossSidebarMenu>
            <CossSidebarMenuItem>
              <CossSidebarMenuButton
                tooltip={{
                  align: "start",
                  children: (
                    <>
                      <span className="me-2">Search</span>
                      <CossKbd>K</CossKbd>
                    </>
                  ),
                  className: "min-w-32 font-medium",
                  hidden: false,
                  side: "bottom"
                }}
              >
                <CossSearchIcon />
                <span>Search</span>
              </CossSidebarMenuButton>
              <CossSidebarMenuBadge>3</CossSidebarMenuBadge>
            </CossSidebarMenuItem>
          </CossSidebarMenu>,
          (h, sidebar) =>
            SidebarMenu(h).children(
              Tooltip(h, {
                props: { align: "start", open: true, side: "bottom", ...tooltipDefaults },
                onEmit: () => undefined,
                view: (tooltip) =>
                  SidebarMenuItem(h).children(
                    SidebarMenuButton(h, sidebar, { element: tooltip.trigger(h.button) })
                      .children(SearchIcon(h), h.span.children("Search")),
                    TooltipPopup(h, tooltip, { class: "min-w-32 font-medium" })
                      .children(h.span.class("me-2").children("Search"), Kbd(h).children("K")),
                    SidebarMenuBadge(h).children("3")
                  )
              })
            )
        ),
        interact: showTooltip,
        // The sidebar's own tooltip is in the page too, closed, so the popups don't pair by their count.
        scope: ["[data-slot=sidebar-menu-button]", "[data-slot=sidebar-menu-badge]", "[data-slot=tooltip-popup]"]
      })
      expect(result.pixels).toEqual([])
      // The kit's popup has no size variables, and doesn't resize between two triggers.
      // Drawn in the menu's `<ul>`, it takes the list's style, and one opened by a prop isn't `data-instant`.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > tooltip-positioner > tooltip-popup: list-style-type "disc" is "none"",
          "div[2] > tooltip-positioner > tooltip-popup: transition-property "width, height, scale, opacity" is "scale, opacity"",
          "div[2] > tooltip-positioner > tooltip-popup: --popup-height, --popup-width "auto" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-height "30px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --positioner-width "128px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup: --tw-duration "0ms" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport: transition-property "none" is "all"",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div > kbd: list-style-type "disc" is "none"",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div > kbd: --popup-height, --popup-width "auto" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div > kbd: --positioner-height "30px" is undefined",
          "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div > kbd: --positioner-width "128px" is undefined",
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
              SidebarTrigger(h, sidebar, { props: { disabled: true } })
            )
          ]
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
