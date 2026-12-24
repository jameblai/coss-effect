import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from "#lib/icons"
import { buttonVariants, type ButtonSize } from "#ui/button"

interface ClassOption {
  readonly class?: string | undefined
}

/** The landmark around page links, labelled "pagination". Chain a `PaginationContent` on it. */
export const Pagination = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.nav
    .attr("aria-label", "pagination")
    .class(cn("mx-auto flex w-full justify-center", options.class))
    .attr("data-slot", "pagination")

/** The row of page links. Chain `PaginationItem`s on it. */
export const PaginationContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.ul.class(cn("flex flex-row items-center gap-1", options.class)).attr("data-slot", "pagination-content")

/** The place of one link in the row. Its `class` is written as given. */
export const PaginationItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.li.attrs({ class: options.class === "" ? undefined : options.class, "data-slot": "pagination-item" })

type Styleable = Parameters<typeof styled>[0]

export interface PaginationLinkOptions extends ClassOption {
  /** Marks the link to the current page: outlined, with `aria-current="page"`. */
  readonly isActive?: boolean | undefined
  /** The button size of the link. `"icon"` unless set. */
  readonly size?: ButtonSize | undefined
}

interface CustomLinkOptions extends PaginationLinkOptions {
  readonly element?: Styleable | undefined
}

const paginationLink = <Msg>(h: Html.H<Msg>, options: CustomLinkOptions): ReturnType<Html.H<Msg>["a"]["attr"]> => {
  // Whatever its tag, the caller's element only takes attributes and children.
  const element = (options.element ?? h.a) as Html.H<Msg>["a"]
  // It also keeps its own look: a link's button classes are left out.
  const look = options.element === undefined &&
    buttonVariants({ size: options.size ?? "icon", variant: options.isActive === true ? "outline" : "ghost" })
  return styled(element, "pagination-link", look, options.class).attrs({
    "aria-current": options.isActive === true ? "page" : undefined,
    "data-active": options.isActive === undefined ? undefined : String(options.isActive)
  }) as ReturnType<Html.H<Msg>["a"]["attr"]>
}

/**
 * A link to one page, drawn as a ghost button, outlined when `isActive`:
 * `PaginationLink(h, { isActive: true }).attr("href", "#2").children("2")`.
 * Given an `element`, such as a `Button`, it keeps that element's own look.
 */
export function PaginationLink<Msg>(h: Html.H<Msg>, options?: PaginationLinkOptions): ReturnType<Html.H<Msg>["a"]["attr"]>
export function PaginationLink<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: PaginationLinkOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function PaginationLink<Msg>(
  h: Html.H<Msg>,
  options: CustomLinkOptions = {}
): unknown {
  return paginationLink(h, options)
}

const edgeClasses = "max-sm:aspect-square max-sm:p-0"

const edgeLink = <Msg>(h: Html.H<Msg>, options: CustomLinkOptions) =>
  paginationLink(h, { ...options, size: options.size ?? "default", class: cn(edgeClasses, options.class) })

/** The link to the previous page: a chevron and "Previous", the word hidden on a small screen. */
export function PaginationPrevious<Msg>(h: Html.H<Msg>, options?: PaginationLinkOptions): ReturnType<Html.H<Msg>["a"]["attr"]>
export function PaginationPrevious<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: PaginationLinkOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function PaginationPrevious<Msg>(
  h: Html.H<Msg>,
  options: CustomLinkOptions = {}
): unknown {
  return edgeLink(h, options)
    .attr("aria-label", "Go to previous page")
    .children(
      ChevronLeftIcon(h, { class: "sm:-ms-1 rtl:rotate-180" }),
      h.span.class("max-sm:hidden").children("Previous")
    )
}

/** The link to the next page: "Next" and a chevron, the word hidden on a small screen. */
export function PaginationNext<Msg>(h: Html.H<Msg>, options?: PaginationLinkOptions): ReturnType<Html.H<Msg>["a"]["attr"]>
export function PaginationNext<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: PaginationLinkOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function PaginationNext<Msg>(
  h: Html.H<Msg>,
  options: CustomLinkOptions = {}
): unknown {
  return edgeLink(h, options)
    .attr("aria-label", "Go to next page")
    .children(
      h.span.class("max-sm:hidden").children("Next"),
      ChevronRightIcon(h, { class: "sm:-me-1 rtl:rotate-180" })
    )
}

/** Stands for the pages left out between two links. */
export const PaginationEllipsis = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .attr("aria-hidden", "true")
    .class(cn("flex min-w-7 justify-center", options.class))
    .attr("data-slot", "pagination-ellipsis")
    .children(EllipsisIcon(h, { class: "size-5 sm:size-4" }), h.span.class("sr-only").children("More pages"))
