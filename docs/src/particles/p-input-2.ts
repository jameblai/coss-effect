import { Input } from "#ui/input"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Input(h, { size: "sm" }).attrs({ "aria-label": "Enter text", placeholder: "Enter text", type: "text" })
