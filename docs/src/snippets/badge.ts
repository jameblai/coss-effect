// #region import
import { Badge } from "#ui/badge"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Badge(h).children("Badge")
// #endregion

export const link = <Msg>(h: Html.H<Msg>) =>
  // #region link
  Badge(h, { element: h.a.attr("href", "/pricing") }).children("New")
// #endregion
