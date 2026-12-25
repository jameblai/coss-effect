import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  type SidebarParts
} from "#ui/sidebar"
import type { Html } from "effect/ui/html"
import { groups } from "../lib/pages.ts"

export const DocsSidebar = <Msg>(h: Html.H<Msg>, sidebar: SidebarParts, options: { readonly path: string }) =>
  Sidebar(h, sidebar, {
    class: "sticky top-(--header-height) z-30 hidden h-[calc(100svh-var(--header-height))] bg-transparent lg:flex",
    collapsible: "none"
  })?.children(
    SidebarContent(h, {
      class: "px-4 py-2",
      children: [
        h.div.class("h-(--top-spacing) shrink-0"),
        ...groups.map((group) =>
          SidebarGroup(h, { class: "gap-1" }).children(
            SidebarGroupLabel(h, { class: "h-7 px-0 text-sidebar-accent-foreground" }).children(group.title),
            SidebarGroupContent(h).children(
              SidebarMenu(h, { class: "gap-0.5" }).children(
                group.pages.map((page) =>
                  SidebarMenuItem(h).children(
                    SidebarMenuButton(h, sidebar, {
                      class: "ps-3.5 hover:bg-transparent active:bg-transparent",
                      element: h.a.attrs({
                        "aria-current": page.path === options.path ? "page" : undefined,
                        href: page.path
                      }),
                      isActive: page.path === options.path
                    }).children(page.title)
                  )
                )
              )
            )
          )
        )
      ]
    })
  )
