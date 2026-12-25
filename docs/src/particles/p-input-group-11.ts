import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
import { Kbd } from "#ui/kbd"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  InputGroup(h).children(
    InputGroupInput(h).attrs({ "aria-label": "Search", placeholder: "Search…", type: "search" }),
    InputGroupAddon(h, { align: "inline-end" }).children(Kbd(h).children("⌘K"))
  )
