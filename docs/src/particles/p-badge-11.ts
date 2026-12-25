import { Icon } from "#lib/icons"
import { Badge } from "#ui/badge"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Badge(h, { variant: "outline" }).children(
    Icon(h, "check", [["path", { d: "M20 6 9 17l-5-5" }]]),
    "Verified"
  )
