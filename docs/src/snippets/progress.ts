// #region import
import { ProgressRoot } from "#ui/progress"
import { Progress } from "effect/ui/kit"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Progress(h, {
    props: { value: 40 },
    view: (progress) => ProgressRoot(h, progress).attr("aria-label", "Export data")
  })
// #endregion
