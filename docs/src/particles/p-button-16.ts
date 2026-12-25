import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Button(h).children(
    Icon(h, "download", [
      ["path", { d: "M12 15V3" }],
      ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
      ["path", { d: "m7 10 5 5 5-5" }]
    ]),
    "Download"
  )
