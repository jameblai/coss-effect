import { Badge } from "#ui/badge"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) => Badge(h, { element: h.a.attr("href", "/") }).children("Badge")
