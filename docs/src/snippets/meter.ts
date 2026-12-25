// #region import
import { MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue } from "#ui/meter"
import { Meter } from "effect/ui/kit"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Meter(h, {
    props: { value: 40 },
    view: (meter) =>
      MeterRoot(h, meter).children(
        MeterLabel(h, meter).children("Progress"),
        MeterValue(h, meter),
        MeterTrack(h, meter).children(MeterIndicator(h, meter))
      )
  })
// #endregion
