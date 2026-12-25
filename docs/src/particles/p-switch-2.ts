import { Label } from "#ui/label"
import { Switch } from "#ui/switch"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Label(h).children(Switch(h, { props: { checked: false, disabled: true } }), "Marketing emails")
