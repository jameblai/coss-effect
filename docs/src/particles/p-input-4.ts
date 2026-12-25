import { Input } from "#ui/input"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Input(h).attrs({ "aria-label": "Disabled", placeholder: "Disabled", type: "text" }).disabled(true)
