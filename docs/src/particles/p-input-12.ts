import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { Spinner } from "#ui/spinner"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  InputGroup(h).children(
    InputGroupInput(h).attrs({ placeholder: "Processing…", type: "search" }).disabled(true),
    InputGroupAddon(h).children(Spinner(h))
  )
