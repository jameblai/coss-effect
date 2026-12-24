import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronRightIcon, EllipsisIcon } from "#lib/icons"

interface ClassOption {
  readonly class?: string | undefined
}

type Styleable = Parameters<typeof styled>[0]

/**
 * The landmark around a breadcrumb trail, labelled "breadcrumb".
 * Chain a `BreadcrumbList` on it.
 */
export const Breadcrumb = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.nav.attr("aria-label", "breadcrumb"), "breadcrumb", options.class)

/** The ordered list of crumbs. Chain `BreadcrumbItem`s and `BreadcrumbSeparator`s on it. */
export const BreadcrumbList = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.ol
    .class(cn(
      "wrap-break-word flex flex-wrap items-center gap-1.5 text-muted-foreground text-sm sm:gap-2.5",
      options.class
    ))
    .attr("data-slot", "breadcrumb-list")

export const BreadcrumbItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.li.class(cn("inline-flex items-center gap-1.5", options.class)).attr("data-slot", "breadcrumb-item")

/**
 * A link to a page up the trail. `h.a` unless `element` is given:
 * `BreadcrumbLink(h, { element: h.a.attr("href", "/docs") }).children("Docs")`.
 */
export function BreadcrumbLink<Msg>(h: Html.H<Msg>, options?: ClassOption): ReturnType<Html.H<Msg>["a"]["attr"]>
export function BreadcrumbLink<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element: E }
): ReturnType<E["attr"]>
export function BreadcrumbLink<Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element?: Styleable | undefined } = {}
): unknown {
  return styled(options.element ?? h.a, "breadcrumb-link", "transition-colors hover:text-foreground", options.class)
}

/** The current page, at the end of the trail. */
export const BreadcrumbPage = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .attr("aria-current", "page")
    .class(cn("font-normal text-foreground", options.class))
    .attr("data-slot", "breadcrumb-page")

export interface BreadcrumbSeparatorOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** What separates two crumbs, such as `[" / "]`. A chevron when left out. */
  readonly children?: C | undefined
}

/** The mark between two crumbs: a chevron unless `children` are given. */
export const BreadcrumbSeparator = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: BreadcrumbSeparatorOptions<Msg, C> = {}
) =>
  h.li
    .attr("aria-hidden", "true")
    .class(cn("opacity-80 [&>svg]:size-4", options.class))
    .attrs({ "data-slot": "breadcrumb-separator", role: "presentation" })
    .children(options.children ?? ChevronRightIcon(h, { class: "rtl:rotate-180" }))

/** Stands for the crumbs left out of a long trail. Its `class` is written as given. */
export const BreadcrumbEllipsis = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .attrs({
      "aria-hidden": "true",
      class: options.class || undefined,
      "data-slot": "breadcrumb-ellipsis",
      role: "presentation"
    })
    .children(EllipsisIcon(h, { class: "size-4" }), h.span.class("sr-only").children("More"))
