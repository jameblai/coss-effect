import { Button } from "#ui/button"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) => Button(h, { element: h.a.attr("href", "/") }).children("Link")
