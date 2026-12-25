import { Button } from "#ui/button"
import type { Html } from "effect/ui/html"

export const withClass = <Msg>(h: Html.H<Msg>) =>
  // #region class
  Button(h, { class: "rounded-full px-6" }).children("Subscribe")
// #endregion

export const asLink = <Msg>(h: Html.H<Msg>) =>
  // #region element
  Button(h, { element: h.a.attr("href", "/docs"), variant: "outline" }).children("Read the docs")
// #endregion
