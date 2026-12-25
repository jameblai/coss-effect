import { SearchIcon } from "#lib/icons"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  InputGroup(h).children(
    InputGroupInput(h, { size: "lg" }).attrs({ "aria-label": "Search", placeholder: "Search", type: "search" }),
    InputGroupAddon(h).children(SearchIcon(h))
  )
