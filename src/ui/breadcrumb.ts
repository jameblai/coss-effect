import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { ChevronRightIcon, EllipsisIcon } from "#lib/icons"
import type { Html } from "effect/ui/html"

/** The landmark around a trail of links, labelled "breadcrumb". Its child is a `BreadcrumbList`. */
export const Breadcrumb = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.nav.attrs({ "aria-label": "breadcrumb", class: options.class, "data-slot": "breadcrumb" })

/** The trail: `BreadcrumbItem`s with a `BreadcrumbSeparator` between two. */
export const BreadcrumbList = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.ol,
    "breadcrumb-list",
    "wrap-break-word flex flex-wrap items-center gap-1.5 text-muted-foreground text-sm sm:gap-2.5",
    options.class
  )

/** One crumb, around a `BreadcrumbLink` or, for the last one, a `BreadcrumbPage`. */
export const BreadcrumbItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.li, "breadcrumb-item", "inline-flex items-center gap-1.5", options.class)

/**
 * A link to a page up the trail:
 * `BreadcrumbLink(h).attr("href", "/docs").children("Docs")`. For a crumb that
 * opens a menu, `element: MenuTrigger(h, menu)`.
 */
export const BreadcrumbLink = <Msg, E extends Styleable = Html.H<Msg>["a"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.a),
    "breadcrumb-link",
    "transition-colors hover:text-foreground",
    options.class
  )

/** The current page, at the end of the trail. */
export const BreadcrumbPage = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.span, "breadcrumb-page", "font-normal text-foreground", options.class).attr("aria-current", "page")

/** The mark between two crumbs: a chevron, unless you chain your own, `BreadcrumbSeparator(h).children(" / ")`. */
export const BreadcrumbSeparator = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.li, "breadcrumb-separator", "opacity-80 [&>svg]:size-4", options.class)
    .attrs({ "aria-hidden": "true", role: "presentation" })
    // In `forward`, to see the children the caller chains.
    .forward((separator) =>
      separator.content?.length ? separator : separator.children(ChevronRightIcon(h, { class: "rtl:rotate-180" }))
    )

/** Stands for the crumbs left out of a long trail. */
export const BreadcrumbEllipsis = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .attrs({ "aria-hidden": "true", class: options.class, "data-slot": "breadcrumb-ellipsis", role: "presentation" })
    .children(EllipsisIcon(h, { class: "size-4" }), h.span.class("sr-only").children("More"))
