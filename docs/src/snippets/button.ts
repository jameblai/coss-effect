// #region import
import { Button } from "#ui/button"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Button(h).children("Button")
// #endregion

export const link = <Msg>(h: Html.H<Msg>) =>
  // #region link
  Button(h, { element: h.a.attr("href", "/login") }).children("Login")
// #endregion
