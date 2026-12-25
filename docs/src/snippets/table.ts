// #region import
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "#ui/table"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Table(h).children(
    TableCaption(h).children("Caption"),
    TableHeader(h).children(
      TableRow(h).children(
        TableHead(h).children("Header"),
        TableHead(h).children("Header")
      )
    ),
    TableBody(h).children(
      TableRow(h).children(
        TableCell(h).children("Cell"),
        TableCell(h).children("Cell")
      )
    )
  )
// #endregion

export const plain = <Msg>(h: Html.H<Msg>) =>
  // #region default
  Table(h).children(
    TableHeader(h).children("..."),
    TableBody(h).children("...")
  )
// #endregion

export const card = <Msg>(h: Html.H<Msg>) =>
  // #region card
  Table(h, { variant: "card" }).children(
    TableHeader(h).children("..."),
    TableBody(h).children("...")
  )
// #endregion

export const header = <Msg>(h: Html.H<Msg>) =>
  // #region header
  TableHeader(h).children(
    TableRow(h).children(TableHead(h).children("Header"))
  )
// #endregion

export const body = <Msg>(h: Html.H<Msg>) =>
  // #region body
  TableBody(h).children(
    TableRow(h).children(TableCell(h).children("Cell"))
  )
// #endregion

export const footer = <Msg>(h: Html.H<Msg>) =>
  // #region footer
  TableFooter(h).children(
    TableRow(h).children(
      TableCell(h).attr("colspan", "3").children("Footer")
    )
  )
// #endregion

export const row = <Msg>(h: Html.H<Msg>, isSelected: boolean) =>
  // #region row
  TableRow(h)
    .attr("data-state", isSelected ? "selected" : undefined)
    .children(TableCell(h).children("Cell"))
// #endregion

export const head = <Msg>(h: Html.H<Msg>) =>
  // #region head
  TableHead(h).children("Header")
// #endregion

export const cell = <Msg>(h: Html.H<Msg>) =>
  // #region cell
  TableCell(h).children("Cell")
// #endregion

export const caption = <Msg>(h: Html.H<Msg>) =>
  // #region caption
  TableCaption(h).children("Caption")
// #endregion
