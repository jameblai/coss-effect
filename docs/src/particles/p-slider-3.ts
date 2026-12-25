import { Slider } from "#ui/slider"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Slider(h, { getAriaLabel: () => "Value", props: { value: 50, disabled: true } })
