import { Toggle } from "#ui/toggle"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Toggle(h, { variant: "outline", props: { pressed: false, disabled: true } }).children("Disabled")
