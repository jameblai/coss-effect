// #region import
import { Skeleton } from "#ui/skeleton"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Skeleton(h, { class: "size-10 rounded-full" })
// #endregion
