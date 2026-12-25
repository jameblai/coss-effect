// #region import
import { Spinner } from "#ui/spinner"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Spinner(h)
// #endregion
