import { Spinner } from "#ui/spinner"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) => Spinner(h)
