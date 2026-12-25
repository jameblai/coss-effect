// #region import
import { AnchoredToastProvider, ToastProvider } from "#ui/toast"
// #endregion
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

export const provider = <Msg>(h: Html.H<Msg>, app: View.Content<Msg>) =>
  // #region provider
  ToastProvider(h, {
    children: [
      AnchoredToastProvider(h, {
        children: [h.main.children(app)]
      })
    ]
  })
// #endregion

export const position = <Msg>(h: Html.H<Msg>, app: View.Content<Msg>) =>
  // #region position
  ToastProvider(h, { position: "top-center", children: [app] })
// #endregion
