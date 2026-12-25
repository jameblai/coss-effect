// #region import
import { Label } from "#ui/label"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Label(h).attr("for", "email").children("Email")
// #endregion
