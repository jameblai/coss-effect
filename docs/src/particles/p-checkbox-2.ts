import { Checkbox } from "#ui/checkbox"
import { Label } from "#ui/label"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Label(h).children(Checkbox(h, { props: { checked: true, disabled: true } }), "Accept terms and conditions")
