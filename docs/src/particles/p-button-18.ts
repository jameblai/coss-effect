import { Button } from "#ui/button"
import { Spinner } from "#ui/spinner"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Button(h, { props: { disabled: true } }).children(Spinner(h), "Loading...")
