import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "#ui/breadcrumb"
import { Button } from "#ui/button"
import { menuDefaults, MenuLinkItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenPages: {},
  RequestedClosePages: {}
})

const pages = [
  { value: "docs", label: "Docs", href: "/docs" },
  { value: "particles", label: "Particles", href: "/docs#primitives-and-particles" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenPages: ($) => $.evolve({ open: true }),
    RequestedClosePages: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Breadcrumb(h).children(
      BreadcrumbList(h).children(
        BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/").children("Home")),
        BreadcrumbSeparator(h),
        Menu(h, {
          props: { ...menuDefaults, align: "start", items: pages, open: model.open },
          onEmit: {
            RequestedOpen: () => ParticleMessage.RequestedOpenPages(),
            RequestedClose: () => ParticleMessage.RequestedClosePages(),
            Picked: () => undefined,
            Highlighted: () => undefined,
            RequestedQuery: () => undefined,
            Settled: () => undefined
          },
          view: (menu) =>
            BreadcrumbItem(h).children(
              Button(h, {
                class: "-m-1.5 text-muted-foreground",
                element: MenuTrigger(h, menu),
                size: "icon-sm",
                variant: "ghost"
              }).attr("aria-label", "More pages").children(BreadcrumbEllipsis(h)),
              MenuPopup(h, menu).children(
                pages.map(({ href, label, value }) => MenuLinkItem(h, menu, { href, value }).children(label))
              )
            )
        }),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/docs/").children("Components")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
      )
    )
})
