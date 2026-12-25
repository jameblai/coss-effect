import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "#ui/pagination"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Pagination(h).children(
    PaginationContent(h).children(
      PaginationItem(h).children(PaginationPrevious(h).attr("href", "#")),
      PaginationItem(h).children(PaginationLink(h).attr("href", "#").children("1")),
      PaginationItem(h).children(PaginationLink(h, { isActive: true }).attr("href", "#").children("2")),
      PaginationItem(h).children(PaginationLink(h).attr("href", "#").children("3")),
      PaginationItem(h).children(PaginationEllipsis(h)),
      PaginationItem(h).children(PaginationNext(h).attr("href", "#"))
    )
  )
