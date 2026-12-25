import { Button } from "#ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  InputGroup(h).children(
    InputGroupInput(h).attrs({ "aria-label": "Search", placeholder: "Type to search…", type: "search" }),
    InputGroupAddon(h, { align: "inline-end" }).children(
      Button(h, { size: "xs", variant: "secondary" }).children("Search")
    )
  )
