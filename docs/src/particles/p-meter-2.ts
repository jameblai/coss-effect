import { MeterRoot } from "#ui/meter"
import type { Html } from "effect/ui/html"
import { Meter } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Meter(h, {
    props: { value: 50 },
    view: (meter) => MeterRoot(h, meter).attr("aria-label", "Storage usage")
  })
