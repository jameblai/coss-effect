// #region import
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "#ui/breadcrumb"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Breadcrumb(h).children(
    BreadcrumbList(h).children(
      BreadcrumbItem(h).children(
        BreadcrumbLink(h).attr("href", "/").children("Home")
      ),
      BreadcrumbSeparator(h),
      BreadcrumbItem(h).children(BreadcrumbEllipsis(h)),
      BreadcrumbSeparator(h),
      BreadcrumbItem(h).children(
        BreadcrumbLink(h).attr("href", "/components").children("Components")
      ),
      BreadcrumbSeparator(h),
      BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
    )
  )
// #endregion
