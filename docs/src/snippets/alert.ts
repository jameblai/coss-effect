// #region import
import { Alert, AlertDescription, AlertTitle } from "#ui/alert"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Alert(h).children(
    AlertTitle(h).children("Heads up!"),
    AlertDescription(h).children("Describe what can be done about it here.")
  )
// #endregion
