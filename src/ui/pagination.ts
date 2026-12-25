import { cn } from "#lib/cn"
import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from "#lib/icons"
import { type ButtonSize, buttonVariants } from "#ui/button"
import type { Html } from "effect/ui/html"

/** The landmark around page links, labelled "pagination". Its child is a `PaginationContent`. */
export const Pagination = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.nav, "pagination", "mx-auto flex w-full justify-center", options.class).attr("aria-label", "pagination")

/** The row of links, each in a `PaginationItem`. */
export const PaginationContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.ul, "pagination-content", "flex flex-row items-center gap-1", options.class)

export const PaginationItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.li.attrs({ class: options.class, "data-slot": "pagination-item" })

interface LinkOptions extends ClassOption {
  /** Marks the link to the current page: outlined, with `aria-current="page"`. */
  readonly isActive?: boolean | undefined
  readonly size?: ButtonSize | undefined
}

/**
 * A link to one page, with the look of a ghost button:
 * `PaginationLink(h, { isActive: true }).attr("href", "#2").children("2")`.
 * An `element`, such as a `Button`, keeps its own look.
 */
export const PaginationLink = <Msg, E extends Styleable = Html.H<Msg>["a"]>(
  h: Html.H<Msg>,
  options: LinkOptions & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.a),
    "pagination-link",
    options.element === undefined &&
      buttonVariants({ size: options.size ?? "icon", variant: options.isActive === true ? "outline" : "ghost" }),
    options.class
  ).attrs({
    "aria-current": options.isActive === true ? "page" : undefined,
    "data-active": options.isActive?.toString(),
    // Over the slot of a `Button`.
    "data-slot": "pagination-link"
  })

const edge = "max-sm:aspect-square max-sm:p-0"

/**
 * The link to the previous page, whose text is hidden on a small screen:
 * `PaginationPrevious(h).attr("href", "#1")`. Chain an `aria-label` to name it
 * in another language.
 */
export const PaginationPrevious = <Msg, E extends Styleable = Html.H<Msg>["a"]>(
  h: Html.H<Msg>,
  options: LinkOptions & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  PaginationLink(h, { ...options, class: cn(edge, options.class), size: options.size ?? "default" })
    .attr("aria-label", "Go to previous page")
    .children(
      ChevronLeftIcon(h, { class: "sm:-ms-1 rtl:rotate-180" }),
      h.span.class("max-sm:hidden").children("Previous")
    )

/** The link to the next page, with the options of `PaginationPrevious`. */
export const PaginationNext = <Msg, E extends Styleable = Html.H<Msg>["a"]>(
  h: Html.H<Msg>,
  options: LinkOptions & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  PaginationLink(h, { ...options, class: cn(edge, options.class), size: options.size ?? "default" })
    .attr("aria-label", "Go to next page")
    .children(
      h.span.class("max-sm:hidden").children("Next"),
      ChevronRightIcon(h, { class: "sm:-me-1 rtl:rotate-180" })
    )

/** Stands for the pages left out between two links. */
export const PaginationEllipsis = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.span, "pagination-ellipsis", "flex min-w-7 justify-center", options.class)
    .attr("aria-hidden", "true")
    .children(EllipsisIcon(h, { class: "size-5 sm:size-4" }), h.span.class("sr-only").children("More pages"))
