import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { Spinner } from "#ui/spinner"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  InputGroup(h).children(
    InputGroupInput(h).attrs({ "aria-label": "Search", placeholder: "Searching…", type: "search" }).disabled(true),
    InputGroupAddon(h, { align: "inline-end" }).children(Spinner(h))
  )
