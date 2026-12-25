import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "#ui/breadcrumb"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Breadcrumb(h).children(
    BreadcrumbList(h).children(
      BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/").children("Home")),
      BreadcrumbSeparator(h).children(" / "),
      BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/docs/").children("Components")),
      BreadcrumbSeparator(h).children(" / "),
      BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
    )
  )
