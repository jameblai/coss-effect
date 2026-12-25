// #region import
import { Separator } from "#ui/separator"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Separator(h)
// #endregion

export const vertical = <Msg>(h: Html.H<Msg>) =>
  // #region vertical
  Separator(h, { props: { orientation: "vertical" } })
// #endregion
