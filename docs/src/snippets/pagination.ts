// #region import
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "#ui/pagination"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Pagination(h).children(
    PaginationContent(h).children(
      PaginationItem(h).children(PaginationPrevious(h).attr("href", "#")),
      PaginationItem(h).children(PaginationLink(h).attr("href", "#").children("1")),
      PaginationItem(h).children(PaginationEllipsis(h)),
      PaginationItem(h).children(PaginationNext(h).attr("href", "#"))
    )
  )
// #endregion
