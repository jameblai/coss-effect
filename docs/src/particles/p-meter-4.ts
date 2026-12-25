import { MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue } from "#ui/meter"
import type { Html } from "effect/ui/html"
import { Meter } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Meter(h, {
    props: { value: 700, min: 500, max: 1000, valueText: "700" },
    view: (meter) =>
      MeterRoot(h, meter).children(
        h.div.class("flex items-center justify-between gap-2").children(
          MeterLabel(h, meter).children("Bandwidth (Mbps)"),
          MeterValue(h, meter)
        ),
        MeterTrack(h, meter).children(MeterIndicator(h, meter))
      )
  })
