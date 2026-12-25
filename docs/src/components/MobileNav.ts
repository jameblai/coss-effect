import { Button } from "#ui/button"
import { drawerDefaults, DrawerPanel, DrawerPopup, DrawerTrigger } from "#ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"
import { Menu09Icon } from "../lib/icons.ts"
import { groups } from "../lib/pages.ts"

const MobileNavMessage = UiSchema.TaggedEnum({
  ClickedLink: {},
  RequestedOpenMenu: {},
  RequestedCloseMenu: {}
})

/** The button and the drawer that hold the navigation where the sidebar has no room. */
export const MobileNav = Html.component({
  name: "MobileNav",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: MobileNavMessage
}).make({
  init: () => ({ open: false }),
  update: {
    ClickedLink: ($) => $.evolve({ open: false }),
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false })
  },
  view: (h, model) => {
    const link = (href: string, label: string) =>
      h.a
        .class("flex items-center gap-2 py-1.5 text-muted-foreground")
        .attr("href", href)
        .on("click", MobileNavMessage.ClickedLink())
        .children(label)
    const title = (label: string) => h.div.class("font-medium text-sm").children(label)
    return Drawer(h, {
      props: { ...drawerDefaults("left"), open: model.open },
      onEmit: {
        RequestedClose: () => MobileNavMessage.RequestedCloseMenu(),
        RequestedOpen: () => MobileNavMessage.RequestedOpenMenu(),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div.class("contents").children(
          Button(h, {
            class: "relative -ms-1.5 size-8 flex lg:hidden",
            element: DrawerTrigger(h, drawer),
            size: "icon",
            variant: "ghost"
          }).children(
            Menu09Icon(h, { class: "size-5" }),
            h.span.class("sr-only").children("Toggle Menu")
          ),
          DrawerPopup(h, drawer, { showCloseButton: true, variant: "straight" })?.attr("aria-label", "Menu").children(
            DrawerPanel(h, drawer, {
              class: "flex flex-col gap-12 p-6 pt-8",
              scrollFade: false,
              children: [
                h.div.class("flex flex-col gap-3").children(
                  title("Menu"),
                  h.div.class("flex flex-col gap-1").children(link("/docs", "Docs"))
                ),
                h.div.class("flex flex-col gap-8").children(
                  groups.map((group) =>
                    h.div.class("flex flex-col gap-3").children(
                      title(group.title),
                      h.div.class("flex flex-col gap-0.5").children(
                        group.pages.map((page) => link(page.path, page.title))
                      )
                    )
                  )
                )
              ]
            })
          )
        )
    })
  }
})
