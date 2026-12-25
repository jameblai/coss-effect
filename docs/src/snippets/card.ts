// #region import
import { Card, CardDescription, CardFooter, CardHeader, CardPanel, CardTitle } from "#ui/card"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Card(h).children(
    CardHeader(h).children(
      CardTitle(h).children("Title"),
      CardDescription(h).children("Description")
    ),
    CardPanel(h).children("Content"),
    CardFooter(h).children("Footer")
  )
// #endregion

export const heading = <Msg>(h: Html.H<Msg>) =>
  // #region heading
  CardTitle(h, { element: h.h2 }).children("Title")
// #endregion
